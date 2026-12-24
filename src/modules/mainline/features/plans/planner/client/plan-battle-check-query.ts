import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import {
  createPlanJoins,
  createPlanLine,
  findUnplacedPlace,
  type PlanEncounter,
  type PlanJoinFinder,
  type PlanLineForm,
} from "@/modules/mainline/features/plans/planner/data/plan-battle-joins";
import { createPlanBattleRoute } from "@/modules/mainline/features/plans/planner/data/plan-battle-route";
import type { PlanLearnsetRow } from "@/modules/mainline/features/plans/planner/data/plan-battle-moves";
import {
  summarizePlanBattles,
  type PlanBattleSummary,
} from "@/modules/mainline/features/plans/planner/data/plan-battle-summary";
import {
  createPlanTeam,
  type PlannedPokemon,
  type PlanTeamFacts,
} from "@/modules/mainline/features/plans/planner/data/plan-battle-team";
import { readPlanGame } from "@/modules/mainline/features/plans/planner/client/plan-game-reader";
import type { PlanMember } from "@/modules/mainline/features/plans/types";
import {
  buildPlanStoryMatchups,
  readGameStoryBattles,
  resolveLatestAttributesByForm,
  resolveLatestAttributesByMove,
  type GameStoryBattles,
} from "@/modules/mainline/public-story-battles";
import { applyBaseStatOverrides } from "@/modules/reference/features/pokemon/data/base-stat-overrides";
import { applyMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/data/move-attribute-overrides";
import { readBaseStatOverrides } from "@/modules/reference/features/pokemon/server/base-stat-override-reader";
import { readMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/server/move-override-reader";
import { loadChunkedReferenceRows } from "@/modules/reference/reference-rows";
import type {
  MoveAttribute,
  PokemonAttributes,
  Type,
} from "@/modules/reference/types";
import {
  ensureVersionGroupData,
  readGameMovesOnDevice,
  readVersionGroupOnDevice,
} from "@/platform/local-db/game-downloads";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { byId, uniqueNumberIds } from "@/shared/utils/collections";

/* What the check is about: the team, and the version and expansions it is for. */
export type PlanBattleCheckInput = {
  expansionIds: number[];
  gameId: number;
  generationOrder: number;
  members: PlanMember[];
  versionGroupId: number;
  versionGroupSlug: string;
};

type PlanBattleData = {
  chosenChoiceKeys: ReadonlySet<string>;
  facts: PlanTeamFacts;
  generationId: number;
  getJoin: PlanJoinFinder;
  locationNames: ReadonlyMap<number, string>;
  /* False while the game's moves aren't on the device yet, so types stand in. */
  movesOnDevice: boolean;
  route: ReturnType<typeof createPlanBattleRoute>;
  story: GameStoryBattles;
  team: (PlannedPokemon & { unplaced: string | null })[];
  types: Type[];
};

const loadError = "Unable to load what the team can do in this game.";

/* The moves a Pokémon learns by growing; the rest are taught whenever. */
const levelMethods = new Set(["evolution", "level_up", "starting_move"]);

/*
 * The choices the team settles: where one side of a choice hands over a
 * Pokémon of its lines and no other side does, that side counts as picked.
 */
export const getSettledChoices = (
  pokemon: GameStoryBattles["pokemon"],
  teamSpeciesIds: ReadonlySet<number>,
): ReadonlySet<string> => {
  const keysByMilestone = new Map<number, Set<string>>();

  for (const { choiceKey, milestoneId, speciesId } of pokemon) {
    if (choiceKey !== null && teamSpeciesIds.has(speciesId)) {
      keysByMilestone.set(
        milestoneId,
        (keysByMilestone.get(milestoneId) ?? new Set()).add(choiceKey),
      );
    }
  }

  return new Set(
    [...keysByMilestone.values()].flatMap((keys) =>
      keys.size === 1 ? [...keys] : [],
    ),
  );
};

/*
 * Everything the check reads: the game's Story battles, and how the team's
 * Pokémon are met, evolve and learn in the Plan's version. Null when the
 * game isn't on the device and can't come in offline.
 */
export const readPlanBattleData = async ({
  expansionIds,
  gameId,
  members,
  versionGroupId,
  versionGroupSlug,
}: PlanBattleCheckInput): Promise<PlanBattleData | null> => {
  const supabase = await getLocalQueryClient();

  await getSignedInTrainerId(supabase);

  try {
    await ensureVersionGroupData(versionGroupId);
  } catch (error) {
    if (navigator.onLine || (await readVersionGroupOnDevice(versionGroupId))) {
      throw error;
    }

    return null;
  }

  const reference = supabase.schema("reference");
  const { generationId } = await readPlanGame(supabase, versionGroupSlug);
  const versionGroupIds = [versionGroupId, ...expansionIds];
  const familiesResult = await reference
    .from("pokemon_species")
    .select("evolution_family_id")
    .in("id", uniqueNumberIds(members.map((member) => member.speciesId)));

  if (familiesResult.error) throw new Error(loadError);

  const speciesResult = await reference
    .from("pokemon_species")
    .select("id, evolution_family_id, name, national_number, slug")
    .in(
      "evolution_family_id",
      uniqueNumberIds(
        (familiesResult.data ?? []).map((row) => row.evolution_family_id),
      ),
    );

  if (speciesResult.error) throw new Error(loadError);

  const speciesById = byId(speciesResult.data ?? []);
  const speciesIds = [...speciesById.keys()];
  const [
    formsResult,
    edgesResult,
    encounters,
    waysResult,
    methodsResult,
    typesResult,
    naturesResult,
    itemsResult,
    baseStatOverrides,
    movesOnDevice,
    story,
  ] = await Promise.all([
    reference
      .from("pokemon_forms")
      .select("id, is_default, name, slug, species_id")
      .in("species_id", speciesIds),
    reference
      .from("pokemon_evolution_edges")
      .select(
        "from_form_id, introduced_generation_id, minimum_level, to_form_id, version_group_id",
      )
      .in("to_species_id", speciesIds),
    loadChunkedReferenceRows<{
      condition: string | null;
      encounter_way_id: number;
      form_id: number;
      game_id: number | null;
      level_min: number | null;
      location_id: number;
      species_id: number;
    }>(
      speciesIds,
      (ids, from, to) =>
        reference
          .from("pokemon_encounters")
          .select(
            "condition, encounter_way_id, form_id, game_id, level_min, location_id, species_id",
          )
          .in("species_id", ids)
          .in("version_group_id", versionGroupIds)
          .order("id", { ascending: true })
          .range(from, to),
      loadError,
    ),
    reference.from("encounter_ways").select("id, slug"),
    reference.from("learn_methods").select("id, slug"),
    reference.from("types").select("*"),
    reference
      .from("natures")
      .select("id, decreased_stat, increased_stat, name")
      .in("id", uniqueNumberIds(members.map((member) => member.natureId))),
    reference
      .from("items")
      .select("id, name, slug")
      .in("id", uniqueNumberIds(members.map((member) => member.heldItemId))),
    readBaseStatOverrides(supabase, { versionGroupId }),
    readGameMovesOnDevice(versionGroupId),
    readGameStoryBattles(supabase, {
      expansionIds,
      gameId,
      generationId,
      versionGroupId,
    }),
  ]);

  if (
    formsResult.error ||
    edgesResult.error ||
    waysResult.error ||
    methodsResult.error ||
    typesResult.error ||
    naturesResult.error ||
    itemsResult.error
  ) {
    throw new Error(loadError);
  }

  const forms = formsResult.data ?? [];
  const formIds = forms.map((form) => form.id);
  const inGame = encounters.filter(
    (row) => row.game_id === null || row.game_id === gameId,
  );
  const [rulesResult, attributesResult, learnsets, locationsResult] =
    await Promise.all([
      reference
        .from("pokemon_form_rules")
        .select("form_id, form_class, is_regional")
        .in("form_id", formIds),
      reference
        .from("pokemon_attributes")
        .select("*")
        .in("form_id", formIds)
        .lte("generation_start_id", generationId),
      loadChunkedReferenceRows<{
        form_id: number;
        game_id: number | null;
        learn_method_id: number;
        level_learned_at: number | null;
        move_id: number;
        scope_operation: string;
        sort_order: number;
      }>(
        formIds,
        (ids, from, to) =>
          reference
            .from("pokemon_learnsets")
            .select(
              "form_id, game_id, learn_method_id, level_learned_at, move_id, scope_operation, sort_order",
            )
            .in("form_id", ids)
            .eq("version_group_id", versionGroupId)
            .order("id", { ascending: true })
            .range(from, to),
        loadError,
      ),
      reference
        .from("locations")
        .select("id, name")
        .in(
          "id",
          uniqueNumberIds([
            ...inGame.map((row) => row.location_id),
            ...story.steps.map((step) => step.locationId),
          ]),
        ),
    ]);

  if (rulesResult.error || attributesResult.error || locationsResult.error) {
    throw new Error(loadError);
  }

  const attributesByForm = resolveLatestAttributesByForm(
    applyBaseStatOverrides<PokemonAttributes>(
      attributesResult.data ?? [],
      baseStatOverrides,
      versionGroupId,
    ),
  );
  const moveIds = uniqueNumberIds([
    ...learnsets.map((row) => row.move_id),
    ...members.flatMap((member) => member.moveIds),
  ]);
  const [movesResult, moveAttributes, moveOverrides, abilitiesResult] =
    await Promise.all([
      reference.from("moves").select("id, name, slug").in("id", moveIds),
      loadChunkedReferenceRows<MoveAttribute>(
        moveIds,
        (ids, from, to) =>
          reference
            .from("move_attributes")
            .select("*")
            .in("move_id", ids)
            .lte("generation_start_id", generationId)
            .order("move_id", { ascending: true })
            .order("generation_start_id", { ascending: true })
            .range(from, to),
        loadError,
      ),
      readMoveVersionGroupOverrides(supabase, { moveIds, versionGroupId }),
      reference
        .from("abilities")
        .select("id, name")
        .in(
          "id",
          uniqueNumberIds([
            ...members.map((member) => member.abilityId),
            ...[...attributesByForm.values()].flatMap((row) => [
              row.primary_ability_id,
              row.secondary_ability_id,
              row.hidden_ability_id,
            ]),
          ]),
        ),
    ]);

  if (movesResult.error || abilitiesResult.error) throw new Error(loadError);

  const attributesByMove = resolveLatestAttributesByMove(
    applyMoveVersionGroupOverrides(
      moveAttributes,
      moveOverrides,
      versionGroupId,
    ),
  );
  const ruleByForm = new Map(
    (rulesResult.data ?? []).map((rule) => [rule.form_id, rule]),
  );
  const lineForms = forms.map((form): PlanLineForm => {
    const rule = ruleByForm.get(form.id);

    return {
      id: form.id,
      isDefault: form.is_default,
      isVariant: rule?.form_class === "variant" || Boolean(rule?.is_regional),
      speciesId: form.species_id,
    };
  });
  const route = createPlanBattleRoute(story.steps, versionGroupId);
  const wayById = byId(waysResult.data ?? []);
  const locationById = byId(locationsResult.data ?? []);
  const waysToGet = inGame.flatMap((row): PlanEncounter[] => {
    const way = wayById.get(row.encounter_way_id);
    const location = locationById.get(row.location_id);

    return way && location
      ? [
          {
            condition: row.condition,
            formId: row.form_id,
            locationId: row.location_id,
            locationName: location.name,
            minimumLevel: row.level_min ?? 1,
            speciesId: row.species_id,
            waySlug: way.slug,
          },
        ]
      : [];
  });
  const getJoin = createPlanJoins({
    encounters: waysToGet,
    forms: lineForms,
    handovers: story.pokemon,
    route,
  });
  const edges = (edgesResult.data ?? [])
    .filter(
      (edge) =>
        edge.introduced_generation_id <= generationId &&
        (edge.version_group_id === null ||
          versionGroupIds.includes(edge.version_group_id)),
    )
    .map((edge) => ({
      fromFormId: edge.from_form_id,
      minimumLevel: edge.minimum_level,
      toFormId: edge.to_form_id,
    }));
  const methodById = byId(methodsResult.data ?? []);
  const removed = new Set(
    learnsets
      .filter(
        (row) =>
          row.scope_operation === "remove" &&
          (row.game_id === null || row.game_id === gameId),
      )
      .map((row) => `${row.form_id}:${row.move_id}`),
  );
  const ownLearnset = learnsets.flatMap((row): PlanLearnsetRow[] =>
    (row.game_id === null || row.game_id === gameId) &&
    !removed.has(`${row.form_id}:${row.move_id}`)
      ? [
          {
            formId: row.form_id,
            isByLevel: levelMethods.has(
              methodById.get(row.learn_method_id)?.slug ?? "",
            ),
            isOnEvolving:
              methodById.get(row.learn_method_id)?.slug === "evolution",
            level: row.level_learned_at,
            moveId: row.move_id,
            sortOrder: row.sort_order,
          },
        ]
      : [],
  );
  const taughtForms = new Set(ownLearnset.map((row) => row.formId));

  return {
    chosenChoiceKeys: getSettledChoices(story.pokemon, new Set(speciesIds)),
    facts: {
      abilityNames: new Map(
        (abilitiesResult.data ?? []).map((ability) => [
          ability.id,
          ability.name,
        ]),
      ),
      attributesByForm,
      formById: new Map(
        forms.flatMap((form) => {
          const species = speciesById.get(form.species_id);

          return species
            ? [
                [
                  form.id,
                  {
                    evolutionFamilyId: species.evolution_family_id,
                    id: form.id,
                    isDefault: form.is_default,
                    name: form.name,
                    nationalNumber: species.national_number,
                    slug: form.slug,
                    speciesId: species.id,
                    speciesName: species.name,
                    speciesSlug: species.slug,
                  },
                ] as const,
              ]
            : [];
        }),
      ),
      heldItems: byId(itemsResult.data ?? []),
      /* A form with no moves of its own learns what its species' default does. */
      learnset: [
        ...ownLearnset,
        ...forms
          .filter((form) => !form.is_default && !taughtForms.has(form.id))
          .flatMap((form) => {
            const base = forms.find(
              (other) =>
                other.is_default && other.species_id === form.species_id,
            );

            return ownLearnset
              .filter((row) => row.formId === base?.id)
              .map((row) => ({ ...row, formId: form.id }));
          }),
      ],
      moves: new Map(
        (movesResult.data ?? []).map((move) => [
          move.id,
          {
            attributes: attributesByMove.get(move.id) ?? null,
            name: move.name,
            slug: move.slug,
          },
        ]),
      ),
      natures: byId(naturesResult.data ?? []),
      typeById: byId(typesResult.data ?? []),
    },
    generationId,
    getJoin,
    locationNames: new Map(
      [...locationById.values()].map(({ id, name }) => [id, name]),
    ),
    movesOnDevice,
    route,
    story,
    team: members.map((member) => {
      const line = createPlanLine({
        edges,
        formId: member.formId,
        forms: lineForms,
        getJoin,
      });

      return {
        line,
        member,
        unplaced: findUnplacedPlace(waysToGet, line.formIds, route),
      };
    }),
    types: typesResult.data ?? [],
  };
};

export type PlanBattleCheck = PlanBattleSummary & {
  /* The game has no set order, so when a Pokémon joins follows Voydex's. */
  isOpenWorld: boolean;
  movesOnDevice: boolean;
  /* Where each battle is fought, by the battle's id. */
  places: ReadonlyMap<string, string>;
};

/* Reads every Story battle for the planned team, with its levels this far from theirs. */
export const buildPlanBattleCheck = async (
  data: PlanBattleData,
  { gameId, generationOrder, versionGroupId }: PlanBattleCheckInput,
  gap: number,
): Promise<PlanBattleCheck> => {
  /* The battle estimate's damage calculator loads with the check alone. */
  const { createBattleEstimator } =
    await import("@/modules/reference/features/battle-estimate/domain/battle-estimator");
  const { getTeam, joinedAs } = createPlanTeam({
    facts: data.facts,
    gap,
    route: data.route,
    team: data.team,
  });
  const model = await buildPlanStoryMatchups({
    chosenChoiceKeys: data.chosenChoiceKeys,
    createEstimator: createBattleEstimator,
    gameId,
    generationId: data.generationId,
    generationOrder,
    storyRows: data.story.rows,
    team: getTeam,
    types: data.types,
    versionGroupId,
  });

  const battles = model.chapters.flatMap((chapter) => chapter.battles);

  return {
    ...summarizePlanBattles({
      battles,
      joins: data.team.map(({ line, member, unplaced }) => {
        /* Where the one in its first battle came from, else the first of its line. */
        const formId = joinedAs.get(member.slot)?.formId ?? line.join?.formId;

        return {
          join: formId === undefined ? null : data.getJoin(formId),
          slot: member.slot,
          unplaced,
        };
      }),
    }),
    isOpenWorld: data.story.isOpenWorld,
    movesOnDevice: data.movesOnDevice,
    places: new Map(
      battles.flatMap((battle) => {
        const place = data.route.place(battle);
        const name = place === null ? null : data.locationNames.get(place);

        return name ? [[battle.id, name] as const] : [];
      }),
    ),
  };
};

import {
  toOpponentTeams,
  type OpponentMemberRow,
} from "@/modules/mainline/features/simulator/data/simulator-opponents";
import { newSimulatorPokemon } from "@/modules/mainline/features/simulator/data/simulator-setup";
import type {
  SimulatorSources,
  SimulatorSourceTeam,
} from "@/modules/mainline/features/simulator/types";
import {
  getStoryChoiceKey,
  resolveLatestAttributesByForm,
  toPlanMoveSlots,
} from "@/modules/mainline/public-simulator-sources";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { readLegendarySpecies } from "@/modules/reference/features/pokemon/server/legendary-species-reader";
import { getTrainerPortraitUrl } from "@/modules/reference/features/trainers/data/trainer-portraits";
import {
  loadChunkedReferenceRows,
  loadPagedReferenceRows,
} from "@/modules/reference/reference-rows";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import type { Database } from "@/shared/types/database.types";
import { uniqueNumberIds } from "@/shared/utils/collections";

type TrackingRow<Table extends keyof Database["tracking"]["Tables"]> =
  Database["tracking"]["Tables"][Table]["Row"];
type FormRow = Pick<
  Database["reference"]["Tables"]["pokemon_forms"]["Row"],
  "id" | "name" | "slug" | "species_id"
>;
type TeamMemberRow = Omit<
  TrackingRow<"mainline_opponent_team_members">,
  "ally_opponent_id" | "created_at"
>;
type MemberMoveRow = Pick<
  TrackingRow<"mainline_opponent_team_member_moves">,
  "move_id" | "slot" | "team_member_id"
>;
type ChoiceOptionRow = Pick<
  TrackingRow<"mainline_milestone_decision_options">,
  "label" | "milestone_id" | "slug"
>;
type BossRow = Pick<
  TrackingRow<"mainline_opponent_boss_strengths">,
  "team_member_id"
>;

type FormAttributesRow =
  Database["reference"]["Tables"]["pokemon_attributes"]["Row"];
type TypeSlugById = ReadonlyMap<number, PokemonTypeSlug>;

const formatCount = (count: number) => `${count} Pokémon`;

/*
 * Your Plays of the setup's version group, the last one opened first, each
 * with its current team. A Play with no team yet has nothing to give.
 */
const readPlayTeams = async (
  supabase: ServerSupabaseClient,
  { userId, versionGroupId }: { userId: string; versionGroupId: number },
): Promise<SimulatorSourceTeam[]> => {
  const views = supabase.schema("views");
  const plays = await views
    .from("mainline_play_summary")
    .select("game_name, last_opened_at, play_id, play_name, updated_at")
    .eq("user_id", userId)
    .eq("version_group_id", versionGroupId)
    .is("archived_at", null);

  if (plays.error) {
    throw new Error("Unable to load your Plays.");
  }

  const rows = (plays.data ?? []).toSorted((left, right) =>
    (right.last_opened_at ?? right.updated_at ?? "").localeCompare(
      left.last_opened_at ?? left.updated_at ?? "",
    ),
  );
  const playIds = rows.flatMap((play) => play.play_id ?? []);

  if (!playIds.length) {
    return [];
  }

  const members = await views
    .from("mainline_play_team_detail")
    .select(
      "ability_id, form_id, form_name, form_slug, held_item_id, is_default_form, level, moves, nature_id, nickname, play_id, slot, species_id, species_name, tera_type_id",
    )
    .in("play_id", playIds)
    .eq("roster_state_slug", "active")
    .order("slot", { ascending: true, nullsFirst: false });

  if (members.error) {
    throw new Error("Unable to load your Plays' teams.");
  }

  return rows.flatMap((play): SimulatorSourceTeam[] => {
    const team = (members.data ?? []).filter(
      (member) => member.play_id === play.play_id && member.slot !== null,
    );

    return play.play_id && team.length
      ? [
          {
            detail: [play.game_name, formatCount(team.length)]
              .filter(Boolean)
              .join(", "),
            key: `play:${play.play_id}`,
            members: team.map((member) => ({
              imageUrl: getPokemonFormImageUrl({
                name: member.form_name,
                slug: member.form_slug,
              }),
              name:
                member.nickname ??
                (member.is_default_form
                  ? member.species_name
                  : member.form_name),
              pokemon: {
                ...newSimulatorPokemon({
                  formId: member.form_id,
                  speciesId: member.species_id,
                }),
                abilityId: member.ability_id,
                heldItemId: member.held_item_id,
                level: member.level,
                moveIds: toPlanMoveSlots(member.moves),
                natureId: member.nature_id,
                nickname: member.nickname,
                teraTypeId: member.tera_type_id,
              },
            })),
            name: play.play_name ?? "Untitled Play",
          },
        ]
      : [];
  });
};

/* Your Plans for the setup's version group, the last changed first. */
const readPlanTeams = async (
  supabase: ServerSupabaseClient,
  { userId, versionGroupId }: { userId: string; versionGroupId: number },
): Promise<SimulatorSourceTeam[]> => {
  const views = supabase.schema("views");
  const plans = await views
    .from("mainline_team_plan_summary")
    .select("archived_at, team_plan_id, team_plan_name")
    .eq("user_id", userId)
    .eq("version_group_id", versionGroupId)
    .order("updated_at", { ascending: false });

  if (plans.error) {
    throw new Error("Unable to load your Plans.");
  }

  const rows = (plans.data ?? []).filter((plan) => plan.archived_at === null);
  const planIds = rows.flatMap((plan) => plan.team_plan_id ?? []);

  if (!planIds.length) {
    return [];
  }

  const members = await views
    .from("mainline_team_plan_detail")
    .select(
      "ability_id, held_item_id, moves, nature_id, slot, target_form_id, target_form_name, target_form_slug, target_species_id, target_species_name, team_plan_id",
    )
    .in("team_plan_id", planIds)
    .order("slot");

  if (members.error) {
    throw new Error("Unable to load your Plans' Pokémon.");
  }

  return rows.flatMap((plan): SimulatorSourceTeam[] => {
    const team = (members.data ?? []).flatMap((member) =>
      member.team_plan_id === plan.team_plan_id &&
      member.target_form_id !== null &&
      member.target_species_id !== null
        ? [
            {
              imageUrl: getPokemonFormImageUrl({
                name:
                  member.target_form_name ?? member.target_species_name ?? "",
                slug: member.target_form_slug,
              }),
              name: member.target_species_name ?? "Pokémon",
              pokemon: {
                ...newSimulatorPokemon({
                  formId: member.target_form_id,
                  speciesId: member.target_species_id,
                }),
                abilityId: member.ability_id,
                heldItemId: member.held_item_id,
                moveIds: toPlanMoveSlots(member.moves),
                natureId: member.nature_id,
              },
            },
          ]
        : [],
    );

    return plan.team_plan_id && team.length
      ? [
          {
            detail: formatCount(team.length),
            key: `plan:${plan.team_plan_id}`,
            members: team,
            name: plan.team_plan_name ?? "Untitled Plan",
          },
        ]
      : [];
  });
};

const opponentsFailure = "Unable to load this game's opponents.";

/*
 * Every opponent of the game and its expansions with the team it brings to
 * each battle, in the story's order.
 */
const readOpponentTeams = async (
  supabase: ServerSupabaseClient,
  {
    gameId,
    isRealTime,
    typeSlugById,
    versionGroupIds,
  }: {
    gameId: number;
    isRealTime: boolean;
    typeSlugById: TypeSlugById;
    versionGroupIds: number[];
  },
): Promise<SimulatorSourceTeam[]> => {
  const reference = supabase.schema("reference");
  const tracking = supabase.schema("tracking");
  const [battlesResult, opponents, milestones, categories, legendaries] =
    await Promise.all([
      supabase
        .schema("views")
        .from("mainline_story_battles")
        .select(
          "battle_id, game_id, milestone_id, opponent_id, player_side, sort_order, version_group_id",
        )
        .in("version_group_id", versionGroupIds),
      tracking
        .from("mainline_opponents")
        .select(
          "game_id, id, name, opponent_role, primary_type_id, sprite_slug",
        )
        .in("version_group_id", versionGroupIds),
      tracking
        .from("mainline_milestones")
        .select("category_id, id, name, sort_order")
        .in("version_group_id", versionGroupIds),
      tracking
        .from("mainline_categories")
        .select("id, sort_order")
        .in("version_group_id", versionGroupIds),
      readLegendarySpecies(supabase),
    ]);

  if (
    battlesResult.error ||
    opponents.error ||
    milestones.error ||
    categories.error
  ) {
    throw new Error(opponentsFailure);
  }

  const opponentById = new Map(
    (opponents.data ?? []).map((opponent) => [opponent.id, opponent]),
  );
  const milestoneById = new Map(
    (milestones.data ?? []).map((milestone) => [milestone.id, milestone]),
  );
  const categoryOrderById = new Map(
    (categories.data ?? []).map((category) => [
      category.id,
      category.sort_order,
    ]),
  );
  const battles = (battlesResult.data ?? [])
    .flatMap((battle) => {
      const opponent = opponentById.get(battle.opponent_id ?? 0);
      const milestone = milestoneById.get(battle.milestone_id ?? 0);

      /* A frenzy of dodging is no battle (Legends' nobles without one). */
      return battle.battle_id !== null &&
        opponent &&
        milestone &&
        battle.player_side !== "not-a-battle"
        ? [
            {
              battleId: battle.battle_id,
              gameId: battle.game_id ?? opponent.game_id,
              milestoneName: milestone.name,
              opponentName: opponent.name,
              order: [
                versionGroupIds.indexOf(battle.version_group_id ?? 0),
                categoryOrderById.get(milestone.category_id) ?? 0,
                milestone.sort_order,
                battle.sort_order ?? 0,
              ],
              portraitUrl: getTrainerPortraitUrl(opponent.sprite_slug),
              role: opponent.opponent_role,
              typeSlug: typeSlugById.get(opponent.primary_type_id ?? 0) ?? null,
            },
          ]
        : [];
    })
    .toSorted(
      (left, right) =>
        left.order
          .map((value, index) => value - right.order[index])
          .find((difference) => difference !== 0) ?? 0,
    );
  const members = await loadChunkedReferenceRows<TeamMemberRow>(
    battles.map((battle) => battle.battleId),
    (chunk, from, to) =>
      tracking
        .from("mainline_opponent_team_members")
        .select(
          "battle_id, decision_milestone_id, decision_option_slug, dynamaxes, form_id, game_id, held_item_id, id, level, slot, tera_type_id, variant_label, variant_slug",
        )
        .in("battle_id", chunk)
        /* Who fights beside you isn't who you face. */
        .is("ally_opponent_id", null)
        .order("id", { ascending: true })
        .range(from, to),
    opponentsFailure,
  );

  if (!members.length) {
    return [];
  }

  const memberIds = members.map((member) => member.id);
  const decisionIds = uniqueNumberIds(
    members.map((member) => member.decision_milestone_id),
  );
  const [forms, moves, options, bosses] = await Promise.all([
    loadChunkedReferenceRows<FormRow>(
      uniqueNumberIds(members.map((member) => member.form_id)),
      (chunk, from, to) =>
        reference
          .from("pokemon_forms")
          .select("id, name, slug, species_id")
          .in("id", chunk)
          .order("id")
          .range(from, to),
      opponentsFailure,
    ),
    loadChunkedReferenceRows<MemberMoveRow>(
      memberIds,
      (chunk, from, to) =>
        tracking
          .from("mainline_opponent_team_member_moves")
          .select("move_id, slot, team_member_id")
          .in("team_member_id", chunk)
          .order("team_member_id")
          .order("slot")
          .range(from, to),
      opponentsFailure,
    ),
    loadPagedReferenceRows<ChoiceOptionRow>(
      (from, to) =>
        tracking
          .from("mainline_milestone_decision_options")
          .select("label, milestone_id, slug")
          .in("milestone_id", decisionIds.length ? decisionIds : [0])
          .order("id")
          .range(from, to),
      opponentsFailure,
    ),
    loadPagedReferenceRows<BossRow>(
      (from, to) =>
        tracking
          .from("mainline_opponent_boss_strengths")
          .select("team_member_id")
          .order("team_member_id")
          .range(from, to),
      opponentsFailure,
    ),
  ]);
  const formById = new Map(forms.map((form) => [form.id, form]));
  const bossIds = new Set(bosses.map((boss) => boss.team_member_id));
  const optionLabelByKey = new Map(
    options.map((option) => [
      getStoryChoiceKey(option.milestone_id, option.slug),
      option.label,
    ]),
  );
  const movesByMember = new Map<number, OpponentMemberRow["moveIds"]>();

  for (const move of moves) {
    const slots = movesByMember.get(move.team_member_id) ?? [
      null,
      null,
      null,
      null,
    ];

    slots[move.slot - 1] = move.move_id;
    movesByMember.set(move.team_member_id, slots);
  }

  return toOpponentTeams({
    battles,
    gameId,
    isRealTime,
    members: members.flatMap((member): OpponentMemberRow[] => {
      const form = formById.get(member.form_id);

      if (!form) {
        throw new Error(opponentsFailure);
      }

      const choiceKey =
        member.decision_milestone_id !== null &&
        member.decision_option_slug !== null
          ? getStoryChoiceKey(
              member.decision_milestone_id,
              member.decision_option_slug,
            )
          : null;

      return [
        {
          battleId: member.battle_id,
          choiceLabel: choiceKey
            ? (optionLabelByKey.get(choiceKey) ?? null)
            : null,
          dynamaxes: member.dynamaxes,
          formId: member.form_id,
          formName: form.name,
          gameId: member.game_id,
          heldItemId: member.held_item_id,
          id: member.id,
          imageUrl: getPokemonFormImageUrl(form),
          isBoss: bossIds.has(member.id),
          isLegendary: Boolean(legendaries[form.species_id]),
          level: member.level,
          moveIds: movesByMember.get(member.id) ?? [null, null, null, null],
          slot: member.slot,
          speciesId: form.species_id,
          teamKey: `${member.game_id ?? ""}:${choiceKey ?? ""}:${member.variant_slug ?? ""}`,
          teraTypeId: member.tera_type_id,
          variantLabel: member.variant_label,
        },
      ];
    }),
  });
};

const readTypeSlugs = async (
  supabase: ServerSupabaseClient,
): Promise<TypeSlugById> => {
  const { data, error } = await supabase
    .schema("reference")
    .from("types")
    .select("id, slug");

  if (error) {
    throw new Error("Unable to load the types.");
  }

  return new Map(
    data.flatMap((type): [number, PokemonTypeSlug][] =>
      isPokemonTypeSlug(type.slug) ? [[type.id, type.slug]] : [],
    ),
  );
};

/* Each form's types as the game's generation has them, its first type first. */
const readTypeSlugsByForm = async (
  supabase: ServerSupabaseClient,
  {
    formIds,
    generationId,
    typeSlugById,
  }: { formIds: number[]; generationId: number; typeSlugById: TypeSlugById },
): Promise<SimulatorSources["typeSlugsByForm"]> => {
  const attributes = await loadChunkedReferenceRows<FormAttributesRow>(
    formIds,
    (chunk, from, to) =>
      supabase
        .schema("reference")
        .from("pokemon_attributes")
        .select("*")
        .in("form_id", chunk)
        .lte("generation_start_id", generationId)
        .order("form_id")
        .order("generation_start_id")
        .range(from, to),
    "Unable to load those Pokémon's types.",
  );

  return new Map(
    [...resolveLatestAttributesByForm(attributes)].map(([formId, latest]) => [
      formId,
      [latest.primary_type_id, latest.secondary_type_id].flatMap(
        (typeId) => typeSlugById.get(typeId ?? 0) ?? [],
      ),
    ]),
  );
};

/* Every team a setup of this game can be filled from. */
export const readSimulatorSources = async (
  supabase: ServerSupabaseClient,
  {
    gameId,
    generationId,
    isRealTime,
    userId,
    versionGroupIds,
  }: {
    gameId: number;
    generationId: number;
    /* Legends: Z-A, whose bosses need their own numbers. */
    isRealTime: boolean;
    userId: string;
    /* The game's own, then its expansions'. */
    versionGroupIds: number[];
  },
): Promise<SimulatorSources> => {
  const typeSlugById = await readTypeSlugs(supabase);
  const [plays, plans, opponents] = await Promise.all([
    readPlayTeams(supabase, { userId, versionGroupId: versionGroupIds[0] }),
    readPlanTeams(supabase, { userId, versionGroupId: versionGroupIds[0] }),
    readOpponentTeams(supabase, {
      gameId,
      isRealTime,
      typeSlugById,
      versionGroupIds,
    }),
  ]);

  return {
    opponents,
    plans,
    plays,
    typeSlugsByForm: await readTypeSlugsByForm(supabase, {
      formIds: uniqueNumberIds(
        [...plays, ...plans, ...opponents].flatMap((team) =>
          team.members.map(({ pokemon }) => pokemon.formId),
        ),
      ),
      generationId,
      typeSlugById,
    }),
  };
};

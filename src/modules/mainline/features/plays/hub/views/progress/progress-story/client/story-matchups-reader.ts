import { readMainlinePlayMilestoneTimelineSnapshots } from "@/modules/mainline/features/plays/shared/client/play-timeline-reader";
import {
  getPlayTeamSnapshotFormIds,
  parsePlayTeamSnapshot,
  type PlayTeamSnapshotMember,
} from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import { orderPlayMilestones } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import {
  resolveLatestAttributesByForm,
  resolveLatestAttributesByMove,
} from "@/modules/mainline/features/plays/hub/data/team-member-mappers";
import type { MainlinePlaySummary } from "@/modules/mainline/features/plays/shared/types";
import { readItemVersionGroupEffects } from "@/modules/reference/features/items/server/item-effect-reader";
import { isBattleFormMechanic } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { readZMoveSources } from "@/modules/reference/features/pokemon/server/battle-form-reader";
import { toBaseStats } from "@/modules/reference/features/pokemon/domain/battle-math";
import { applyBaseStatOverrides } from "@/modules/reference/features/pokemon/data/base-stat-overrides";
import { applyMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/data/move-attribute-overrides";
import { readBaseStatOverrides } from "@/modules/reference/features/pokemon/server/base-stat-override-reader";
import { readMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/server/move-override-reader";
import { readMoveStyles } from "@/modules/reference/features/battle-estimate/server/move-style-reader";
import type { BattleBoss } from "@/modules/reference/features/battle-estimate/types";
import {
  readBossMoves,
  readMoveTimings,
} from "@/modules/reference/features/battle-estimate/server/move-timing-reader";
import { readLegendarySpecies } from "@/modules/reference/features/pokemon/server/legendary-species-reader";
import { readFormTypeSlugs } from "@/modules/reference/features/pokemon/server/form-type-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

import { withZMoveNames } from "../data/story-opponent-z-moves";
import {
  buildStoryLevelCap,
  getStoryChoiceKey,
  type StoryMatchupMilestone,
  type StoryMatchupsRows,
  type StoryOpponentMoveRow,
  type StoryOpponentPartyRow,
} from "../data/story-matchups-model";

/* Each Story battle's id, or each opponent's, from the milestones' battles. */
export const readRefIds = (
  milestones: StoryMatchupMilestone[],
  field: "battle_id" | "opponent_id",
) => [
  ...new Set(
    milestones.flatMap((milestone) =>
      Array.isArray(milestone.opponent_refs)
        ? milestone.opponent_refs.flatMap((ref) =>
            ref &&
            typeof ref === "object" &&
            !Array.isArray(ref) &&
            typeof ref[field] === "number"
              ? [ref[field]]
              : [],
          )
        : [],
    ),
  ),
];

const OPPONENT_MOVES_PAGE_SIZE = 1000;

/*
 * Their Pokémon's moves by team row, in slot order, with each move's type
 * and category as the Play's generation and version group have them.
 */
export const readOpponentMoves = async (
  supabase: ServerSupabaseClient,
  {
    generationId,
    memberIds,
    versionGroupId,
  }: {
    generationId: number;
    memberIds: number[];
    versionGroupId: number | null;
  },
): Promise<Map<number, StoryOpponentMoveRow[]>> => {
  /* A game and its add-ons pass a page's 1,000 rows, so read them all page by page. */
  const slots: { move_id: number; slot: number; team_member_id: number }[] = [];

  for (let from = 0; ; from += OPPONENT_MOVES_PAGE_SIZE) {
    const slotsResult = await supabase
      .schema("tracking")
      .from("mainline_opponent_team_member_moves")
      .select("team_member_id, slot, move_id")
      .in("team_member_id", memberIds)
      .order("team_member_id", { ascending: true })
      .order("slot", { ascending: true })
      .range(from, from + OPPONENT_MOVES_PAGE_SIZE - 1);

    if (slotsResult.error) {
      throw new Error("Unable to load the Play's Story opponents' moves.");
    }

    const page = slotsResult.data ?? [];

    slots.push(...page);

    if (page.length < OPPONENT_MOVES_PAGE_SIZE) {
      break;
    }
  }
  const moveIds = uniqueNumberIds(slots.map((slot) => slot.move_id));

  if (!moveIds.length) {
    return new Map();
  }

  const [movesResult, attributesResult, overrides] = await Promise.all([
    supabase
      .schema("reference")
      .from("moves")
      .select("id, name, slug")
      .in("id", moveIds),
    supabase
      .schema("reference")
      .from("move_attributes")
      .select("*")
      .in("move_id", moveIds)
      .lte("generation_start_id", generationId),
    readMoveVersionGroupOverrides(supabase, { moveIds, versionGroupId }),
  ]);

  if (movesResult.error || attributesResult.error) {
    throw new Error("Unable to load the Play's Story opponents' moves.");
  }

  const moveById = new Map(
    (movesResult.data ?? []).map((move) => [move.id, move]),
  );
  const attributesByMove = resolveLatestAttributesByMove(
    applyMoveVersionGroupOverrides(
      attributesResult.data ?? [],
      overrides,
      versionGroupId,
    ),
  );
  const movesByMember = new Map<number, StoryOpponentMoveRow[]>();

  for (const slot of slots) {
    const move = moveById.get(slot.move_id);

    if (!move) {
      throw new Error("Unable to load a Story opponent's move.");
    }

    const attributes = attributesByMove.get(slot.move_id);
    const moves = movesByMember.get(slot.team_member_id) ?? [];

    moves.push({
      accuracy: attributes?.accuracy ?? null,
      damageClass: attributes?.damage_class ?? null,
      id: move.id,
      name: move.name,
      power: attributes?.power ?? null,
      priority: attributes?.priority ?? 0,
      slug: move.slug,
      typeId: attributes?.type_id ?? null,
      zMoveName: null,
    });
    movesByMember.set(slot.team_member_id, moves);
  }

  return movesByMember;
};

/* Abilities' names by id, for the battle estimate. */
export const readAbilityNames = async (
  supabase: ServerSupabaseClient,
  abilityIds: number[],
): Promise<Map<number, string>> => {
  if (!abilityIds.length) {
    return new Map();
  }

  const result = await supabase
    .schema("reference")
    .from("abilities")
    .select("id, name")
    .in("id", abilityIds);

  if (result.error) {
    throw new Error("Unable to load abilities' names.");
  }

  return new Map(
    (result.data ?? []).map((ability) => [ability.id, ability.name]),
  );
};

/*
 * Each opponent's team in each Story battle, and the team of any ally
 * fighting beside you there, with each Pokémon's name and types in
 * the Play's generation, how it powers up (its battle form, Tera Type or
 * Dynamax), what it holds and its moves as the Play's version group plays
 * them, and the choices (such as the starter) the Play has recorded, so a
 * team that depends on one can be picked.
 */
export const readOpponentTeams = async (
  supabase: ServerSupabaseClient,
  {
    battleIds,
    generationId,
    playId,
    versionGroupId,
  }: {
    battleIds: number[];
    generationId: number | null;
    /* The Play whose choices pick between teams; null for none (a Plan). */
    playId: string | null;
    versionGroupId: number | null;
  },
): Promise<Pick<StoryMatchupsRows, "chosenChoiceKeys" | "partyRows">> => {
  const [membersResult, decisionsResult] = await Promise.all([
    supabase
      .schema("tracking")
      .from("mainline_opponent_team_members")
      .select(
        "id, battle_id, ally_opponent_id, game_id, decision_milestone_id, decision_option_slug, variant_slug, variant_label, slot, form_id, level, held_item_id, tera_type_id, dynamaxes",
      )
      .in("battle_id", battleIds)
      .order("id", { ascending: true }),
    playId === null
      ? null
      : supabase
          .schema("gameplay")
          .from("mainline_play_milestone_decisions")
          .select("milestone_id, decision_option_id")
          .eq("play_id", playId),
  ]);

  if (membersResult.error || decisionsResult?.error) {
    throw new Error("Unable to load the Play's Story opponents' teams.");
  }

  const members = membersResult.data ?? [];

  if (!members.length) {
    return { chosenChoiceKeys: new Set(), partyRows: [] };
  }

  const formIds = uniqueNumberIds(members.map((member) => member.form_id));
  const allyIds = uniqueNumberIds(
    members.map((member) => member.ally_opponent_id),
  );
  const decisionMilestoneIds = uniqueNumberIds(
    members.map((member) => member.decision_milestone_id),
  );
  /* Level caps read levels only (no generation), so no mechanic is read. */
  const readsMechanics = generationId !== null;
  const heldItemIds = readsMechanics
    ? uniqueNumberIds(members.map((member) => member.held_item_id))
    : [];
  const teraTypeIds = readsMechanics
    ? uniqueNumberIds(members.map((member) => member.tera_type_id))
    : [];
  const movesByMemberPromise =
    generationId !== null
      ? readOpponentMoves(supabase, {
          generationId,
          memberIds: members.map((member) => member.id),
          versionGroupId,
        })
      : Promise.resolve(new Map<number, StoryOpponentMoveRow[]>());
  const [
    formsResult,
    formRulesResult,
    attributesResult,
    optionsResult,
    itemsResult,
    zCrystalCategoryResult,
    teraTypesResult,
    alliesResult,
    bossesResult,
    legendaryBySpecies,
    movesByMember,
    baseStatOverrides,
    itemEffects,
  ] = await Promise.all([
    supabase
      .schema("reference")
      .from("pokemon_forms")
      .select("id, slug, name, species_id")
      .in("id", formIds),
    readsMechanics
      ? supabase
          .schema("reference")
          .from("pokemon_form_rules")
          .select("form_id, battle_mechanic")
          .in("form_id", formIds)
      : null,
    generationId
      ? supabase
          .schema("reference")
          .from("pokemon_attributes")
          .select("*")
          .in("form_id", formIds)
          .lte("generation_start_id", generationId)
      : null,
    decisionMilestoneIds.length
      ? supabase
          .schema("tracking")
          .from("mainline_milestone_decision_options")
          .select("id, milestone_id, slug, label")
          .in("milestone_id", decisionMilestoneIds)
      : null,
    heldItemIds.length
      ? supabase
          .schema("reference")
          .from("items")
          .select("id, effect_summary, name, slug, primary_category_id")
          .in("id", heldItemIds)
      : null,
    heldItemIds.length
      ? supabase
          .schema("reference")
          .from("item_categories")
          .select("id")
          .eq("slug", "z_crystal")
          .single()
      : null,
    teraTypeIds.length
      ? supabase
          .schema("reference")
          .from("tera_types")
          .select("id, name, type_id")
          .in("id", teraTypeIds)
      : null,
    allyIds.length
      ? supabase
          .schema("tracking")
          .from("mainline_opponents")
          .select("id, name")
          .in("id", allyIds)
      : null,
    readsMechanics
      ? supabase
          .schema("tracking")
          .from("mainline_opponent_boss_strengths")
          .select("*")
          .in(
            "team_member_id",
            members.map((member) => member.id),
          )
      : null,
    readLegendarySpecies(supabase),
    movesByMemberPromise,
    readBaseStatOverrides(supabase, { versionGroupId }),
    readItemVersionGroupEffects(
      supabase,
      heldItemIds.length && versionGroupId ? [versionGroupId] : [],
    ),
  ]);

  if (
    formsResult.error ||
    formRulesResult?.error ||
    attributesResult?.error ||
    optionsResult?.error ||
    itemsResult?.error ||
    zCrystalCategoryResult?.error ||
    teraTypesResult?.error ||
    alliesResult?.error ||
    bossesResult?.error
  ) {
    throw new Error("Unable to load the Play's Story opponents' Pokémon.");
  }

  const bossByMember = new Map<number, BattleBoss>(
    (bossesResult?.data ?? []).map((boss) => [
      boss.team_member_id,
      {
        cutsNonPlusDamage: boss.cuts_non_plus_damage,
        cutsSuperEffectiveDamage: boss.cuts_super_effective_damage,
        multipliers: {
          atk: boss.attack_multiplier,
          def: boss.defense_multiplier,
          hp: boss.hp_multiplier,
          spa: boss.special_attack_multiplier,
          spd: boss.special_defense_multiplier,
          spe: boss.speed_multiplier,
        },
      },
    ]),
  );

  const formById = new Map(
    (formsResult.data ?? []).map((form) => [form.id, form]),
  );
  /* Each species' own name, which its card shows ("Gourgeist", not its size). */
  const speciesResult = await supabase
    .schema("reference")
    .from("pokemon_species")
    .select("id, name")
    .in(
      "id",
      uniqueNumberIds([...formById.values()].map((form) => form.species_id)),
    );

  if (speciesResult.error) {
    throw new Error("Unable to load the Play's Story opponents' Pokémon.");
  }

  const speciesNameById = new Map(
    (speciesResult.data ?? []).map((species) => [species.id, species.name]),
  );
  const allyNameById = new Map(
    (alliesResult?.data ?? []).map((ally) => [ally.id, ally.name]),
  );
  const battleMechanicByForm = new Map(
    (formRulesResult?.data ?? []).map((rule) => [
      rule.form_id,
      isBattleFormMechanic(rule.battle_mechanic) ? rule.battle_mechanic : null,
    ]),
  );
  const zCrystalCategoryId = zCrystalCategoryResult?.data.id;
  const itemById = new Map(
    (itemsResult?.data ?? []).map((item) => [
      item.id,
      {
        effect: itemEffects.get(item.id) ?? item.effect_summary,
        isZCrystal: item.primary_category_id === zCrystalCategoryId,
        name: item.name,
        slug: item.slug,
      },
    ]),
  );
  /* What each held Z-Crystal turns into, to name the Z-Move on their moves. */
  const zCrystalIds = [...itemById]
    .filter(([, item]) => item.isZCrystal)
    .map(([id]) => id);
  const zSources =
    generationId !== null && zCrystalIds.length
      ? await readZMoveSources(supabase, {
          generationId,
          itemIds: zCrystalIds,
        })
      : [];
  const teraTypeById = new Map(
    (teraTypesResult?.data ?? []).map((teraType) => [
      teraType.id,
      { name: teraType.name, typeId: teraType.type_id },
    ]),
  );
  const attributesByForm = resolveLatestAttributesByForm(
    applyBaseStatOverrides(
      attributesResult?.data ?? [],
      baseStatOverrides,
      versionGroupId,
    ),
  );
  /* The abilities each form can have: the two the game picks between, not its hidden one. */
  const abilityIdsByForm = new Map(
    [...attributesByForm].map(([formId, attributes]) => [
      formId,
      uniqueNumberIds([
        attributes.primary_ability_id,
        attributes.secondary_ability_id,
      ]),
    ]),
  );
  const abilityNameById = await readAbilityNames(
    supabase,
    uniqueNumberIds([...abilityIdsByForm.values()].flat()),
  );
  const options = optionsResult?.data ?? [];
  const optionLabelByKey = new Map(
    options.map((option) => [
      getStoryChoiceKey(option.milestone_id, option.slug),
      option.label,
    ]),
  );
  const optionKeyById = new Map(
    options.map((option) => [
      option.id,
      getStoryChoiceKey(option.milestone_id, option.slug),
    ]),
  );

  return {
    chosenChoiceKeys: new Set(
      (decisionsResult?.data ?? []).flatMap(
        (decision) => optionKeyById.get(decision.decision_option_id) ?? [],
      ),
    ),
    partyRows: members.flatMap((member): StoryOpponentPartyRow[] => {
      const form = formById.get(member.form_id);

      if (!form) {
        throw new Error("Unable to load a Story opponent's Pokémon.");
      }

      const heldItem =
        readsMechanics && member.held_item_id !== null
          ? itemById.get(member.held_item_id)
          : null;
      const teraType =
        readsMechanics && member.tera_type_id !== null
          ? teraTypeById.get(member.tera_type_id)
          : null;

      if (heldItem === undefined || teraType === undefined) {
        throw new Error("Unable to load a Story opponent's battle details.");
      }

      const allyName =
        member.ally_opponent_id === null
          ? null
          : allyNameById.get(member.ally_opponent_id);

      if (allyName === undefined) {
        throw new Error("Unable to load a Story battle's ally.");
      }

      const attributes = attributesByForm.get(member.form_id);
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
          abilities: (abilityIdsByForm.get(member.form_id) ?? []).flatMap(
            (id) => abilityNameById.get(id) ?? [],
          ),
          ally:
            member.ally_opponent_id === null || allyName === null
              ? null
              : { id: member.ally_opponent_id, name: allyName },
          baseStats: attributes ? toBaseStats(attributes) : null,
          boss: bossByMember.get(member.id) ?? null,
          battleFormMechanic: battleMechanicByForm.get(member.form_id) ?? null,
          choiceKey,
          choiceLabel: choiceKey
            ? (optionLabelByKey.get(choiceKey) ?? null)
            : null,
          dynamaxes: member.dynamaxes,
          formSlug: form.slug,
          gameId: member.game_id,
          heldItem,
          legendary: legendaryBySpecies[form.species_id] ?? null,
          level: member.level,
          moves:
            heldItem?.isZCrystal && member.held_item_id !== null
              ? withZMoveNames(movesByMember.get(member.id) ?? [], {
                  crystal: { id: member.held_item_id, name: heldItem.name },
                  formId: member.form_id,
                  speciesId: form.species_id,
                  zSources,
                })
              : (movesByMember.get(member.id) ?? []),
          battleId: member.battle_id,
          name: form.name,
          speciesName: speciesNameById.get(form.species_id) ?? form.name,
          primaryTypeId: attributes?.primary_type_id ?? null,
          secondaryTypeId: attributes?.secondary_type_id ?? null,
          slot: member.slot,
          teraType,
          variantKey: member.variant_slug,
          variantLabel:
            member.variant_label ??
            (choiceKey ? (optionLabelByKey.get(choiceKey) ?? null) : null),
        },
      ];
    }),
  };
};

/*
 * What Story matchups reads: the Play's milestones in Story's order with
 * their opponents, which game each opponent belongs to (version-only
 * leaders), their teams, and the team saved with each battle when it was
 * recorded (left out with `teamsThen: false`, for Level caps).
 */
export const readMainlinePlayStoryMatchupRows = async (
  supabase: ServerSupabaseClient,
  playId: string,
  generationId: number | null,
  {
    teamsThen = true,
    versionGroupId = null,
  }: { teamsThen?: boolean; versionGroupId?: number | null } = {},
): Promise<StoryMatchupsRows> => {
  const [
    categoriesResult,
    milestonesResult,
    snapshotEvents,
    moveStylesBySlug,
    moveTimingsBySlug,
    bossMovesBySlug,
  ] = await Promise.all([
    supabase
      .schema("views")
      .from("mainline_play_milestone_category_summary")
      .select("category_id, category_sort_order, content_scope_sort_order")
      .eq("play_id", playId),
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select(
        "badge_refs, category_id, category_name, completed_at, description, is_completed, is_required_for_completion, milestone_id, milestone_name, opponent_refs, sort_order",
      )
      .eq("play_id", playId),
    teamsThen
      ? readMainlinePlayMilestoneTimelineSnapshots(supabase, playId)
      : [],
    /* Level caps read levels only, so no move is read. */
    generationId !== null
      ? readMoveStyles(supabase, versionGroupId)
      : new Map(),
    generationId !== null
      ? readMoveTimings(supabase, versionGroupId)
      : new Map(),
    generationId !== null ? readBossMoves(supabase, versionGroupId) : new Map(),
  ]);

  if (categoriesResult.error || milestonesResult.error) {
    throw new Error("Unable to load the Play's Story battles.");
  }

  const milestones = milestonesResult.data ?? [];
  const opponentIds = readRefIds(milestones, "opponent_id");
  const battleIds = readRefIds(milestones, "battle_id");
  const [opponentsResult, teams] = opponentIds.length
    ? await Promise.all([
        supabase
          .schema("tracking")
          .from("mainline_opponents")
          .select("id, game_id")
          .in("id", opponentIds),
        readOpponentTeams(supabase, {
          battleIds,
          generationId,
          playId,
          versionGroupId,
        }),
      ])
    : [null, { chosenChoiceKeys: new Set<string>(), partyRows: [] }];

  if (opponentsResult?.error) {
    throw new Error("Unable to load the Play's Story opponents.");
  }

  /* The teams then, each Pokémon with its types as the Play's game has them. */
  const snapshotTypeSlugs = await readFormTypeSlugs(
    supabase,
    snapshotEvents.flatMap((event) =>
      getPlayTeamSnapshotFormIds(event.team_snapshots),
    ),
    generationId,
  );
  const snapshotsByMilestoneId = new Map<number, PlayTeamSnapshotMember[]>();

  for (const event of snapshotEvents) {
    if (
      event.milestone_id !== null &&
      !snapshotsByMilestoneId.has(event.milestone_id)
    ) {
      snapshotsByMilestoneId.set(
        event.milestone_id,
        parsePlayTeamSnapshot(event.team_snapshots, snapshotTypeSlugs),
      );
    }
  }

  return {
    ...teams,
    bossMovesBySlug,
    moveStylesBySlug,
    moveTimingsBySlug,
    opponentGameIdById: new Map(
      (opponentsResult?.data ?? []).map((opponent) => [
        opponent.id,
        opponent.game_id,
      ]),
    ),
    orderedMilestones: orderPlayMilestones({
      categories: categoriesResult.data ?? [],
      milestones,
    }),
    snapshotsByMilestoneId,
  };
};

/* Level caps' cap now, from the Play's progress through Story. */
export const readMainlinePlayLevelCap = async (
  supabase: ServerSupabaseClient,
  play: Pick<MainlinePlaySummary, "game_id"> & {
    play_id: string;
  },
) =>
  buildStoryLevelCap({
    playGameId: play.game_id,
    rows: await readMainlinePlayStoryMatchupRows(
      supabase,
      play.play_id,
      /* No generation: the cap needs levels only, not the Pokémon's types. */
      null,
      { teamsThen: false },
    ),
  });

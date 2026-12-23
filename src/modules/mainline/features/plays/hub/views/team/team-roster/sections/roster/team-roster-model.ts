import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  checkPokemonRules,
  type RuleBreaker,
  type RuleCheckContext,
  type RuleCheckPokemon,
} from "@/modules/mainline/features/plays/shared/data/rule-checks";
import {
  getPlayTeamMemberName,
  getPlayTeamMemberTip,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import {
  getPlayTeamSlots,
  playTeamSize,
} from "@/modules/mainline/features/plays/shared/utils/play-team-slots";

export type TeamRosterGroup = "active" | "reserve";

/*
 * How the roster is laid out: `comfortable`, a card each with the picked
 * Pokémon's profile beside them, or `compact`, a wide card each with all it
 * has recorded and nothing to open.
 */
export const teamRosterViews = ["comfortable", "compact"] as const;
export type TeamRosterView = (typeof teamRosterViews)[number];

export type TeamRosterSlot = {
  member: MainlinePlayTeamMember | null;
  position: number;
};

export type TeamRosterSummary = {
  activeCount: number;
  reserveCount: number;
};

/*
 * A group's six slots, as the Plays card and Overview place a team. The
 * reserve's stored slots run 7 to 12 and stand at 1 to 6.
 */
export const getTeamRosterSlots = (
  roster: MainlinePlayTeamMember[],
  group: TeamRosterGroup,
): TeamRosterSlot[] =>
  getPlayTeamSlots(
    roster.filter((member) => member.roster_state_slug === group),
    { slotOffset: group === "active" ? 0 : playTeamSize },
  ).map(({ member, position }) => ({
    member,
    position,
  }));

export type TeamRosterLayout = {
  /* The team's six places, in order. */
  active: TeamRosterSlot[];
  /* The team's first open place, where Add Pokémon stands; null when full. */
  addPosition: number | null;
  /* Null until the Play has a Pokémon: the reserve stays out of sight. */
  reserve: {
    /* The reserve's first open place, which its add card fills; null when full. */
    addPosition: number | null;
    /* Its Pokémon alone, in slot order. */
    filled: (TeamRosterSlot & { member: MainlinePlayTeamMember })[];
  } | null;
};

/*
 * What the Roster draws, the same on a phone and a computer. The team
 * always shows its six places: the first open one adds a Pokémon and the
 * rest stay outlines. The reserve shows its Pokémon and one card that adds
 * to it, never a row of empty places (the count beside its title says how
 * much room is left), and nothing at all until the Play has a Pokémon.
 */
export const getTeamRosterLayout = (
  roster: MainlinePlayTeamMember[],
): TeamRosterLayout => {
  const active = getTeamRosterSlots(roster, "active");
  const reserve = getTeamRosterSlots(roster, "reserve");
  const filled = reserve.flatMap((slot) =>
    slot.member ? [{ ...slot, member: slot.member }] : [],
  );
  const firstOpen = (slots: TeamRosterSlot[]) =>
    slots.find((slot) => !slot.member)?.position ?? null;

  return {
    active,
    addPosition: firstOpen(active),
    reserve:
      filled.length || active.some((slot) => slot.member)
        ? { addPosition: firstOpen(reserve), filled }
        : null,
  };
};

/*
 * The Pokémon that were on this Play's roster and left it (retired, or
 * replaced by another), the latest to join first. History keeps them.
 */
export const getPastTeamMembers = (
  roster: MainlinePlayTeamMember[],
): MainlinePlayTeamMember[] =>
  roster
    .filter(
      (member) =>
        member.roster_state_slug === "retired" ||
        member.roster_state_slug === "replaced",
    )
    .toReversed();

const countFilledSlots = (slots: TeamRosterSlot[]) =>
  slots.filter((slot) => slot.member).length;

export const getTeamRosterSummary = (
  roster: MainlinePlayTeamMember[],
): TeamRosterSummary => {
  const activeCount = countFilledSlots(getTeamRosterSlots(roster, "active"));
  const reserveCount = countFilledSlots(getTeamRosterSlots(roster, "reserve"));

  return {
    activeCount,
    reserveCount,
  };
};

/* The page head's one line: what's on the team and in reserve. */
export const formatTeamRosterSummary = ({
  activeCount,
  reserveCount,
}: TeamRosterSummary): string[] => {
  if (!activeCount && !reserveCount) {
    return ["No Pokémon yet"];
  }

  return [
    `${activeCount} active`,
    reserveCount ? `${reserveCount} in reserve` : null,
  ].filter((fact) => fact !== null);
};

/*
 * The Pokémon the profile opens on: the one the link named, when it is on
 * this roster, else the first by slot.
 */
export const getDefaultTeamMember = (
  roster: MainlinePlayTeamMember[],
  requestedId: string | null = null,
): MainlinePlayTeamMember | null => {
  const requested = requestedId
    ? roster.find((member) => member.play_pokemon_id === requestedId)
    : undefined;

  return (
    requested ??
    [...roster]
      .filter((member) => member.slot !== null)
      .sort((left, right) => (left.slot ?? 13) - (right.slot ?? 13))[0] ??
    null
  );
};

/*
 * React keys for the roster's sheets, which sit side by side: the editor of
 * the selected Pokémon, and the picker that adds one or replaces it. Each
 * resets when its Pokémon changes, and they never share a key.
 */
export const getTeamRosterSheetKeys = (
  selectedPlayPokemonId: string,
  pickerMode: { kind: "add" } | { kind: "replace"; playPokemonId: string },
) => ({
  editor: `editor-${selectedPlayPokemonId}`,
  picker:
    pickerMode.kind === "replace"
      ? `replace-${pickerMode.playPokemonId}`
      : "add",
});

/* A team member as the Play's rule checks read it. */
export const toRuleCheckPokemon = (
  member: MainlinePlayTeamMember,
): RuleCheckPokemon | null =>
  member.form_id && member.species_id
    ? {
        formId: member.form_id,
        isShiny: member.is_shiny,
        level: member.level,
        name: getPlayTeamMemberName(member),
        nickname: member.nickname,
        speciesId: member.species_id,
        typeIds: [member.primaryType?.id, member.secondaryType?.id].filter(
          (typeId): typeId is number => typeId !== undefined,
        ),
      }
    : null;

/* What the Play's rules say about one Pokémon on the team, keyed for lists. */
export const getMemberRuleWarnings = (
  member: MainlinePlayTeamMember,
  context: RuleCheckContext,
) => {
  const pokemon = toRuleCheckPokemon(member);

  return pokemon
    ? checkPokemonRules(pokemon, context).map((warning) => ({
        ...warning,
        key: `${member.play_pokemon_id}:${warning.ruleId}`,
      }))
    : [];
};

/*
 * The Pokémon you have now that break the Play's rules, the team then the
 * reserve, each in slot order. Retired and replaced Pokémon are past.
 */
export const getTeamRuleBreakers = (
  roster: MainlinePlayTeamMember[],
  context: RuleCheckContext,
): RuleBreaker[] =>
  (["active", "reserve"] as const).flatMap((group) =>
    getTeamRosterSlots(roster, group).flatMap(({ member }) => {
      const warnings = member ? getMemberRuleWarnings(member, context) : [];

      return member?.play_pokemon_id && warnings.length
        ? [
            {
              name: getPlayTeamMemberName(member),
              playPokemonId: member.play_pokemon_id,
              pokemon: getPlayTeamMemberTip(member),
              warnings,
            },
          ]
        : [];
    }),
  );

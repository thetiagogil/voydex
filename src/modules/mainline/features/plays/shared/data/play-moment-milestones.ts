import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getTrainerPortraitUrl } from "@/modules/reference/features/trainers/data/trainer-portraits";
import type { Json } from "@/shared/types/database.types";

/* A Pokémon a milestone shows: one you met alone, or the one you chose. */
export type MomentPokemon = {
  imageUrl: string | null;
  name: string;
  typeSlugs: PokemonTypeSlug[];
};

/*
 * Someone you battled for a milestone: a trainer with their portrait (or
 * initials) on their type, or a Pokémon you met alone (a legendary, a
 * titan, a noble), whose art takes the picture.
 */
export type MomentOpponent = {
  name: string;
  /* What they are in the game data: "champion", "kahuna", "gym-leader". */
  role: string;
  /* The Pokémon itself, when you met it alone. */
  pokemon: MomentPokemon | null;
  portraitUrl: string | null;
  typeSlug: PokemonTypeSlug | null;
};

/* What a milestone moment shows beyond its name, from the game data. */
export type MomentMilestone = {
  /* The badge you earned there, by name, for the tip. */
  badgeName: string | null;
  /* The option you picked, when it is a choice you recorded. */
  choice: { label: string; pokemon: MomentPokemon | null } | null;
  /* Its kind, as the game data names it: "Gym", "Boss", "Champion". */
  kind: string | null;
  /* The milestone's own name, as Story says it: "Boulder Badge". */
  name: string | null;
  /* Who you battled there, in the order you meet them, this game's only. */
  opponents: MomentOpponent[];
  place: string | null;
  /* Its kind's slug, for the rules that say what you did. */
  typeSlug: string | null;
};

export type MomentMilestoneRow = {
  badge_refs: Json | null;
  decision_options: Json | null;
  location_name: string | null;
  milestone_id: number | null;
  milestone_name: string | null;
  milestone_type_name: string | null;
  milestone_type_slug: string | null;
  opponent_refs: Json | null;
  selected_decision_option_id: number | null;
};

export type MomentOpponentTeamRow = {
  form_id: number;
  game_id: number | null;
  milestone_id: number;
  opponent_id: number;
  slot: number;
};

export type MomentMilestoneSource = {
  /* The Play's game: a version's own opponents only (Maxie in Ruby). */
  gameId: number | null;
  /* Each opponent's game, where it is one version's only. */
  opponentGameIdById: ReadonlyMap<number, number | null>;
  formById: ReadonlyMap<number, { name: string; slug: string | null }>;
  milestones: readonly MomentMilestoneRow[];
  teamRows: readonly MomentOpponentTeamRow[];
  typeSlugById: ReadonlyMap<number, string>;
  typeSlugsByFormId: ReadonlyMap<number, readonly PokemonTypeSlug[]>;
};

type JsonRecord = Record<string, Json | undefined>;

const toRecords = (value: Json | null): JsonRecord[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is JsonRecord =>
          Boolean(item) && typeof item === "object" && !Array.isArray(item),
      )
    : [];

const asNumber = (value: Json | undefined) =>
  typeof value === "number" ? value : null;

const asString = (value: Json | undefined) =>
  typeof value === "string" && value.trim() ? value : null;

/* Who fights beside you, not against you. */
const ALLY_ROLE = "ally";

/* Opponents that are Pokémon by what they are, whatever their team. */
const pokemonOpponentRoles = new Set(["noble", "titan", "totem"]);

const toMomentPokemon = (
  formId: number | null,
  source: MomentMilestoneSource,
  name?: string,
): MomentPokemon | null => {
  const form = formId === null ? undefined : source.formById.get(formId);

  if (!form || formId === null) {
    return null;
  }

  return {
    imageUrl: getPokemonFormImageUrl(form),
    name: name ?? form.name,
    typeSlugs: [...(source.typeSlugsByFormId.get(formId) ?? [])],
  };
};

/*
 * A Pokémon you meet alone: no portrait, one Pokémon on its team in this
 * game, and either a Pokémon by its role or named after the one it brings
 * (Mewtwo, Rogue Mega Starmie, Hisuian Arcanine). Eusine, with a team of
 * three and no portrait, stays a trainer.
 */
const getLonePokemon = ({
  milestoneId,
  name,
  opponentId,
  role,
  source,
  spriteSlug,
}: {
  milestoneId: number;
  name: string;
  opponentId: number;
  role: string;
  source: MomentMilestoneSource;
  spriteSlug: string | null;
}): MomentPokemon | null => {
  if (spriteSlug) {
    return null;
  }

  const team = source.teamRows.filter(
    (row) =>
      row.milestone_id === milestoneId &&
      row.opponent_id === opponentId &&
      (row.game_id === null || row.game_id === source.gameId),
  );
  const slots = new Set(team.map((row) => row.slot));
  const lone = slots.size === 1 ? team[0] : null;
  const form = lone ? source.formById.get(lone.form_id) : undefined;

  if (!lone || !form) {
    return null;
  }

  const lastWord = form.name.split(" ").at(-1) ?? form.name;

  return pokemonOpponentRoles.has(role) || name.includes(lastWord)
    ? toMomentPokemon(lone.form_id, source, name)
    : null;
};

const getOpponents = (
  milestoneId: number,
  refs: Json | null,
  source: MomentMilestoneSource,
): MomentOpponent[] =>
  [...toRecords(refs)]
    .sort(
      (left, right) =>
        (asNumber(left.sort_order) ?? 0) - (asNumber(right.sort_order) ?? 0),
    )
    .flatMap((ref): MomentOpponent[] => {
      const opponentId = asNumber(ref.opponent_id);
      const name = asString(ref.name);
      const role = asString(ref.opponent_role) ?? "";

      if (opponentId === null || !name || role === ALLY_ROLE) {
        return [];
      }

      const opponentGameId = source.opponentGameIdById.get(opponentId) ?? null;

      if (
        opponentGameId !== null &&
        source.gameId !== null &&
        opponentGameId !== source.gameId
      ) {
        return [];
      }

      const spriteSlug = asString(ref.sprite_slug);
      const typeId = asNumber(ref.primary_type_id);
      const typeSlug = typeId === null ? null : source.typeSlugById.get(typeId);

      return [
        {
          name,
          pokemon: getLonePokemon({
            milestoneId,
            name,
            opponentId,
            role,
            source,
            spriteSlug,
          }),
          portraitUrl: getTrainerPortraitUrl(spriteSlug),
          role,
          typeSlug: typeSlug && isPokemonTypeSlug(typeSlug) ? typeSlug : null,
        },
      ];
    });

const getChoice = (
  row: MomentMilestoneRow,
  source: MomentMilestoneSource,
): MomentMilestone["choice"] => {
  if (row.selected_decision_option_id === null) {
    return null;
  }

  const option = toRecords(row.decision_options).find(
    (item) =>
      asNumber(item.decision_option_id) === row.selected_decision_option_id,
  );
  const label = option ? asString(option.label) : null;

  return option && label
    ? {
        label,
        pokemon: toMomentPokemon(asNumber(option.pokemon_form_id), source),
      }
    : null;
};

/* Every form a set of milestones can picture, for one read of their art. */
export const getMomentMilestoneFormIds = (
  milestones: readonly MomentMilestoneRow[],
  teamRows: readonly MomentOpponentTeamRow[],
): number[] => [
  ...new Set([
    ...teamRows.map((row) => row.form_id),
    ...milestones.flatMap((row) =>
      toRecords(row.decision_options).flatMap((option) => {
        const formId = asNumber(option.pokemon_form_id);

        return formId === null ? [] : [formId];
      }),
    ),
  ]),
];

/* Every opponent a set of milestones names, for one read of their games. */
export const getMomentMilestoneOpponentIds = (
  milestones: readonly MomentMilestoneRow[],
): number[] => [
  ...new Set(
    milestones.flatMap((row) =>
      toRecords(row.opponent_refs).flatMap((ref) => {
        const opponentId = asNumber(ref.opponent_id);

        return opponentId === null ? [] : [opponentId];
      }),
    ),
  ),
];

/* What each milestone moment shows, by milestone id. */
export const buildMomentMilestones = (
  source: MomentMilestoneSource,
): [number, MomentMilestone][] =>
  source.milestones.flatMap((row): [number, MomentMilestone][] =>
    row.milestone_id === null
      ? []
      : [
          [
            row.milestone_id,
            {
              badgeName: asString(toRecords(row.badge_refs)[0]?.name),
              choice: getChoice(row, source),
              kind: row.milestone_type_name,
              name: row.milestone_name,
              opponents: getOpponents(
                row.milestone_id,
                row.opponent_refs,
                source,
              ),
              place: row.location_name,
              typeSlug: row.milestone_type_slug,
            },
          ],
        ],
  );

/*
 * Who or what a milestone's picture shows, where it has no badge: the
 * Pokémon you chose, else the last one you battled there (Giovanni at the
 * end of Silph Co., Steven at the League, Mewtwo in Cerulean Cave). A
 * trainer with no portrait leaves the milestone's own mark.
 */
export type MomentMilestoneSubject =
  | { kind: "pokemon"; pokemon: MomentPokemon }
  | { kind: "trainer"; opponent: MomentOpponent };

export const getMomentMilestoneSubject = (
  milestone: MomentMilestone | undefined,
): MomentMilestoneSubject | null => {
  if (!milestone) {
    return null;
  }

  if (milestone.choice?.pokemon) {
    return { kind: "pokemon", pokemon: milestone.choice.pokemon };
  }

  const last = milestone.opponents.at(-1);

  if (last?.pokemon) {
    return { kind: "pokemon", pokemon: last.pokemon };
  }

  return last?.portraitUrl ? { kind: "trainer", opponent: last } : null;
};

const findRole = (milestone: MomentMilestone, role: string) =>
  milestone.opponents.find((opponent) => opponent.role === role)?.name;

/* "Helix Fossil (Omanyte)" is the Helix Fossil you chose. */
const getChoiceName = (label: string) =>
  label.replace(/\s*\([^)]*\)\s*$/, "").trim() || label;

/*
 * What you did, in the past tense, as History says a milestone: "Earned the
 * Boulder Badge", "Beat Champion Leon", "Chose Scorbunny". A rule for each
 * kind that has one (gyms, trials, the League, titans, crews, nobles,
 * choices, ranks, and a legend you met alone), else null: the caller keeps
 * the milestone's own name. Story keeps its names.
 */
export const getMomentMilestoneTitle = (
  milestone: MomentMilestone | null | undefined,
): string | null => {
  const name = milestone?.name?.trim();

  if (!milestone || !name) {
    return null;
  }

  switch (milestone.typeSlug) {
    case "gym":
      return `Earned the ${name}`;
    case "trial":
      return `Cleared the ${name}`;
    case "grand-trial": {
      const kahuna = findRole(milestone, "kahuna");

      return kahuna ? `Beat Kahuna ${kahuna}` : null;
    }
    case "champion": {
      const champion = findRole(milestone, "champion");

      return champion ? `Beat Champion ${champion}` : null;
    }
    case "titan":
      return `Beat the ${name}`;
    case "team-star": {
      const boss = findRole(milestone, "team-star-boss");

      return boss ? `Beat ${boss} of the ${name}` : null;
    }
    case "noble":
      return `Quelled ${name}`;
    case "decision":
      return milestone.choice
        ? `Chose ${getChoiceName(milestone.choice.label)}`
        : null;
    case "promotion-match":
      return /^Reach /.test(name) ? name.replace(/^Reach /, "Reached ") : null;
    default: {
      /* A legend you met alone: "Faced Mewtwo". */
      const [only, ...rest] = milestone.opponents;

      return only?.pokemon && !rest.length
        ? `Faced ${only.name.includes("/") ? only.pokemon.name : only.name}`
        : null;
    }
  }
};

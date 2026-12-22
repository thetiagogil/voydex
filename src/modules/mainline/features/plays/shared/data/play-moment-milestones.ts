import { getMilestonePlaceIcon } from "@/modules/mainline/features/plays/shared/utils/milestone-places";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getTrainerPortraitUrl } from "@/modules/reference/features/trainers/data/trainer-portraits";
import type { AppIconComponent } from "@/shared/components/labels/app-icon";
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
  /* What History says you did there, where the game data writes it itself. */
  historyTitle: string | null;
  /* Its kind, as the game data names it: "Gym", "Boss", "Champion". */
  kind: string | null;
  /* The milestone's own name, as Story says it: "Boulder Badge". */
  name: string | null;
  /* Who you battled there, in the order you meet them, this game's only. */
  opponents: MomentOpponent[];
  place: string | null;
  /* The milestone's own slug, for the mark of the place it is about. */
  slug: string | null;
  /* Its kind's slug, for the rules that say what you did. */
  typeSlug: string | null;
};

export type MomentMilestoneRow = {
  badge_refs: Json | null;
  decision_options: Json | null;
  location_name: string | null;
  milestone_id: number | null;
  milestone_name: string | null;
  milestone_slug: string | null;
  milestone_type_name: string | null;
  milestone_type_slug: string | null;
  opponent_refs: Json | null;
  selected_decision_option_id: number | null;
};

export type MomentOpponentTeamRow = {
  /* Set when the row is an ally's Pokémon, not the opponent's own. */
  ally_opponent_id: number | null;
  /* The choice this team follows (the steed you picked, your starter). */
  decision_milestone_id: number | null;
  decision_option_slug: string | null;
  form_id: number;
  game_id: number | null;
  /* The Story battle the team is for. */
  battle_id: number;
  slot: number;
};

export type MomentMilestoneSource = {
  /* What the Play chose at each choice it recorded, by that milestone. */
  chosenOptionSlugByMilestoneId: ReadonlyMap<number, string>;
  /* The Play's game: a version's own opponents only (Maxie in Ruby). */
  gameId: number | null;
  /* Each opponent's game, where it is one version's only. */
  opponentGameIdById: ReadonlyMap<number, number | null>;
  formById: ReadonlyMap<number, { name: string; slug: string | null }>;
  /* The titles the game data writes by hand, by milestone. */
  historyTitleByMilestoneId: ReadonlyMap<number, string>;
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

/* "Giratina (Origin)", "Mega Starmie", "Primal Groudon": who it is. */
const getFormBaseName = (formName: string) =>
  formName.replace(/\s*\([^)]*\)\s*$/, "").trim() || formName;

const isNamedAfter = (name: string, formName: string) => {
  const base = getFormBaseName(formName);

  return (
    name.includes(base) || name.includes(base.replace(/^(Mega|Primal) /, ""))
  );
};

/* "Origin Dialga / Origin Palkia" is Origin Dialga when it brings Dialga. */
const getLonePokemonName = (name: string, formName: string) =>
  name.split(" / ").find((part) => isNamedAfter(part, formName)) ?? name;

/*
 * An opponent's own Pokémon in one battle of this Play: this game's, not an
 * ally's, and where the team follows a choice the Play recorded, that
 * choice's only. `other` says every team it has there is another choice's.
 */
const getOwnTeamRows = (battleId: number, source: MomentMilestoneSource) => {
  const rows = source.teamRows.filter(
    (row) =>
      row.battle_id === battleId &&
      row.ally_opponent_id === null &&
      (row.game_id === null ||
        source.gameId === null ||
        row.game_id === source.gameId),
  );
  const own = rows.filter((row) => {
    const chosen =
      row.decision_milestone_id === null
        ? undefined
        : source.chosenOptionSlugByMilestoneId.get(row.decision_milestone_id);

    return chosen === undefined || chosen === row.decision_option_slug;
  });

  return { other: rows.length > 0 && !own.length, own };
};

/*
 * A Pokémon you meet alone: no portrait, and either a Pokémon by its role
 * (a totem with its helpers, a titan) or every Pokémon it brings is the one
 * it is named after (Mewtwo, Rogue Mega Starmie, Giratina in both its
 * forms). Eusine, with a team of three and no portrait, stays a trainer.
 * Its picture is its plain form, else the first it shows. Where the Play
 * can't say which it met (Calyrex before a steed is recorded), it has a
 * name and no picture.
 */
const getLonePokemon = ({
  name,
  role,
  rows,
  source,
  spriteSlug,
}: {
  name: string;
  role: string;
  rows: readonly MomentOpponentTeamRow[];
  source: MomentMilestoneSource;
  spriteSlug: string | null;
}): MomentPokemon | null => {
  if (spriteSlug || !rows.length) {
    return null;
  }

  const byRole = pokemonOpponentRoles.has(role);
  const named = rows.every((row) => {
    const form = source.formById.get(row.form_id);

    return form ? isNamedAfter(name, form.name) : false;
  });

  if (!byRole && !named) {
    return null;
  }

  /* One lead for each team it can have: a choice's, a version's. */
  const leadByTeam = new Map<string, MomentOpponentTeamRow>();

  for (const row of [...rows].sort((left, right) => left.slot - right.slot)) {
    const team = `${row.decision_option_slug ?? ""}:${row.game_id ?? ""}`;
    const lead = leadByTeam.get(team);
    const isPlain = source.formById.get(row.form_id)?.name === name;

    if (!lead || (named && isPlain)) {
      leadByTeam.set(team, row);
    }
  }

  const formIds = [...new Set([...leadByTeam.values()].map((r) => r.form_id))];
  const form = source.formById.get(formIds[0]);

  if (formIds.length !== 1 || !form) {
    return { imageUrl: null, name, typeSlugs: [] };
  }

  return toMomentPokemon(
    formIds[0],
    source,
    getLonePokemonName(name, form.name),
  );
};

const getOpponents = (
  refs: Json | null,
  source: MomentMilestoneSource,
  /* The options you didn't pick, by name: the Latios of "Chose Latias". */
  notChosen: ReadonlySet<string>,
): MomentOpponent[] =>
  [...toRecords(refs)]
    .sort(
      (left, right) =>
        (asNumber(left.sort_order) ?? 0) - (asNumber(right.sort_order) ?? 0),
    )
    .flatMap((ref): MomentOpponent[] => {
      const battleId = asNumber(ref.battle_id);
      const opponentId = asNumber(ref.opponent_id);
      const name = asString(ref.name);
      const role = asString(ref.opponent_role) ?? "";

      if (
        battleId === null ||
        opponentId === null ||
        !name ||
        role === ALLY_ROLE ||
        notChosen.has(name)
      ) {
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

      const team = getOwnTeamRows(battleId, source);

      /* You only meet it on another choice (Palkia, having sided with Irida). */
      if (team.other) {
        return [];
      }

      const spriteSlug = asString(ref.sprite_slug);
      const typeId = asNumber(ref.primary_type_id);
      const typeSlug = typeId === null ? null : source.typeSlugById.get(typeId);

      return [
        {
          name,
          pokemon: getLonePokemon({
            name,
            role,
            rows: team.own,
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

/* What the options you passed over are called, once you recorded a choice. */
const getNotChosenNames = (row: MomentMilestoneRow): Set<string> =>
  new Set(
    row.selected_decision_option_id === null
      ? []
      : toRecords(row.decision_options).flatMap((option) => {
          const label = asString(option.label);

          return label &&
            asNumber(option.decision_option_id) !==
              row.selected_decision_option_id
            ? [label]
            : [];
        }),
  );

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

/* Every opponent (or battle) a set of milestones names, for one read of them. */
export const getMomentMilestoneRefIds = (
  milestones: readonly MomentMilestoneRow[],
  field: "battle_id" | "opponent_id",
): number[] => [
  ...new Set(
    milestones.flatMap((row) =>
      toRecords(row.opponent_refs).flatMap((ref) => {
        const id = asNumber(ref[field]);

        return id === null ? [] : [id];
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
              historyTitle:
                source.historyTitleByMilestoneId.get(row.milestone_id) ?? null,
              kind: row.milestone_type_name,
              name: row.milestone_name,
              opponents: getOpponents(
                row.opponent_refs,
                source,
                getNotChosenNames(row),
              ),
              place: row.location_name,
              slug: row.milestone_slug,
              typeSlug: row.milestone_type_slug,
            },
          ],
        ],
  );

const findRole = (milestone: MomentMilestone, role: string) =>
  milestone.opponents.find((opponent) => opponent.role === role);

const DECISION_TYPE = "decision";
const LEGENDARY_TYPE = "legendary";

/* A line says these words whole: "N" is not in "Dragonspiral Tower". */
export const saysWords = (line: string, words: string | null | undefined) => {
  if (!words) {
    return false;
  }

  const padded = ` ${line.toLowerCase()} `;
  const index = padded.indexOf(words.toLowerCase());

  return (
    index > 0 &&
    !/[\p{L}\p{N}]/u.test(padded[index - 1]) &&
    !/[\p{L}\p{N}]/u.test(padded[index + words.length])
  );
};

const hasPicture = (opponent: MomentOpponent) =>
  Boolean(opponent.pokemon?.imageUrl ?? opponent.portraitUrl);

/* A region before a Pokémon's name: Lady Lilligant is Hisuian Lilligant. */
const REGIONAL_PREFIX = /^(Alolan|Galarian|Hisuian|Paldean) /;

/*
 * The milestone is named for this opponent, by any name it goes by: a pair
 * ("Klara / Avery", "Clair & Lance") by either, a Pokémon by its own name
 * ("Rogue Mega Absol", "Origin Dialga") or without its region.
 */
const namesOpponent = (milestoneName: string, opponent: MomentOpponent) =>
  [opponent.name, ...opponent.name.split(/ \/ | & /), opponent.pokemon?.name]
    .flatMap((name) => (name ? [name, name.replace(REGIONAL_PREFIX, "")] : []))
    .some((name) => saysWords(milestoneName, name));

/*
 * What a milestone's picture shows, where it has no badge: whoever the
 * milestone is named for ("Red", "Mewtwo", Ogerpon though Carmine comes
 * after it); else the place or thing it is about (the haunted Pokémon
 * Tower, not the Marowak you meet there, and not Blue at the Pokémon
 * League). A trainer with no portrait, or a place with no mark of its own,
 * leaves the milestone's type icon. A choice keeps its own mark before and
 * after you pick (Choose Starter's partner, Choose Fossil's fossil): the
 * Pokémon you chose shows beside it, never in its place.
 */
export type MomentMilestoneSubject =
  | { kind: "place"; icon: AppIconComponent }
  | { kind: "pokemon"; pokemon: MomentPokemon }
  | { kind: "trainer"; opponent: MomentOpponent };

export const getMomentMilestoneSubject = (
  milestone: MomentMilestone | undefined,
): MomentMilestoneSubject | null => {
  if (!milestone) {
    return null;
  }

  const named = milestone.opponents.findLast(
    (opponent) =>
      hasPicture(opponent) && namesOpponent(milestone.name ?? "", opponent),
  );

  if (named?.pokemon?.imageUrl) {
    return { kind: "pokemon", pokemon: named.pokemon };
  }

  if (named?.portraitUrl) {
    return { kind: "trainer", opponent: named };
  }

  const icon = getMilestonePlaceIcon(milestone.slug);

  return icon ? { icon, kind: "place" } : null;
};

/*
 * "Helix Fossil (Omanyte)" is the Helix Fossil you chose: a thing, named
 * with what it gives, takes "the". A Pokémon or a person doesn't.
 */
const getChoiceName = (label: string) => {
  const thing = label.replace(/\s*\([^)]*\)\s*$/, "").trim();

  return thing && thing !== label ? `the ${thing}` : label;
};

/* "Ilima's Trial" is his already: no "the" before it. */
const isSomeones = (name: string) => /['’]s /.test(name);

/* The milestone is named for this trainer: "Red", "Commander Kamado". */
const isNamedFor = (name: string, trainer: string) =>
  name === trainer || name.endsWith(` ${trainer}`);

/*
 * A milestone that is one fight says who it was against. A rogue Pokémon is
 * calmed. A Pokémon is faced, since you may catch it or beat it: the one
 * the milestone names (Ogerpon, with Kieran before it), or the only one a
 * legendary's milestone holds in this Play (the Latios of "Roaming Latios
 * or Latias"). A trainer the milestone is named for is beaten.
 */
const getFightTitle = (milestone: MomentMilestone, name: string) => {
  if (/^Rogue /.test(name)) {
    return `Calmed ${name}`;
  }

  const pokemon = milestone.opponents.flatMap((opponent) =>
    opponent.pokemon ? [opponent.pokemon] : [],
  );
  const named = pokemon.filter((one) => saysWords(name, one.name));
  const isOneFight =
    milestone.typeSlug === LEGENDARY_TYPE || milestone.opponents.length === 1;
  const met = named.length ? named : isOneFight ? pokemon : [];

  /* Only one the Play can name and picture: not Calyrex before its steed. */
  if (met.length === 1 && met[0].imageUrl) {
    return `Faced ${met[0].name}`;
  }

  return milestone.opponents.some(
    (opponent) => !opponent.pokemon && isNamedFor(name, opponent.name),
  )
    ? `Beat ${name}`
    : null;
};

/* What a kind's rule says you did, where it has one. */
const getRuleTitle = (milestone: MomentMilestone, name: string) => {
  switch (milestone.typeSlug) {
    case "gym":
      return `Earned the ${name}`;
    case "trial":
      return `Cleared ${isSomeones(name) ? name : `the ${name}`}`;
    case "grand-trial": {
      const kahuna = findRole(milestone, "kahuna")?.name;

      return kahuna ? `Beat Kahuna ${kahuna}` : null;
    }
    case "champion": {
      const champion = findRole(milestone, "champion")?.name;

      if (!champion) {
        return null;
      }

      /* "Champion Alder" says it already. The League names its Champion. */
      return isNamedFor(name, champion)
        ? `Beat ${name}`
        : `Beat Champion ${champion}`;
    }
    case "titan":
      return `Beat the ${name}`;
    case "team-star": {
      const boss = findRole(milestone, "team-star-boss")?.name;

      return boss ? `Beat ${boss} of the ${name}` : null;
    }
    case "noble":
      return `Quelled ${name}`;
    case DECISION_TYPE:
      return null;
    case "promotion-match":
      return /^Reach /.test(name) ? name.replace(/^Reach /, "Reached ") : null;
    default:
      return getFightTitle(milestone, name);
  }
};

/*
 * What you did, in the past tense, as History says a milestone: "Earned the
 * Boulder Badge", "Beat Champion Leon", "Faced Mewtwo", "Chose Scorbunny".
 * What you chose comes first. Then the line the game data writes by hand,
 * for a story beat no rule can word ("Beat Giovanni at Silph Co."). Then
 * the rule of its kind (a badge, a trial, the League, a legendary Pokémon,
 * a person the milestone is named for). Else null: the caller keeps the
 * milestone's own name. Story keeps its names.
 */
export const getMomentMilestoneTitle = (
  milestone: MomentMilestone | null | undefined,
): string | null => {
  const name = milestone?.name?.trim();

  if (!milestone || !name) {
    return null;
  }

  if (milestone.typeSlug === DECISION_TYPE && milestone.choice) {
    return `Chose ${getChoiceName(milestone.choice.label)}`;
  }

  return milestone.historyTitle?.trim() || getRuleTitle(milestone, name);
};

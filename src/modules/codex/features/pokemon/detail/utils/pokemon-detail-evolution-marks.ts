import type {
  PokemonEvolutionEdgeSummary,
  PokemonEvolutionNamedThing,
} from "@/modules/reference/types";

/*
 * What an evolution's arrow shows instead of words: the item, the level, a
 * trade, friendship, a move's type, a place, a gender or the time of day.
 * The words are in its tip.
 */
export type PokemonDetailEvolutionMark =
  | { kind: "friendship" }
  | { kind: "gender"; gender: "female" | "male" }
  | { kind: "item"; item: PokemonEvolutionNamedThing }
  | { kind: "level"; level: number }
  | { kind: "location" }
  | { kind: "other" }
  | { kind: "time"; time: "day" | "dusk" | "night" }
  | { kind: "trade" }
  | { kind: "type"; type: PokemonEvolutionNamedThing };

/* An arrow shows two marks at most: what leads, then what goes with it. */
const MAX_MARKS = 2;

const getTime = (timeOfDay: string | null): "day" | "dusk" | "night" | null => {
  switch (timeOfDay) {
    case "day":
      return "day";
    case "dusk":
      return "dusk";
    /* A full moon falls at night. */
    case "full-moon":
    case "night":
      return "night";
    default:
      return null;
  }
};

const isTrade = ({ edge, method }: PokemonEvolutionEdgeSummary) => {
  const data = edge.condition_data;
  const trigger =
    data && typeof data === "object" && !Array.isArray(data)
      ? data.source_trigger
      : null;

  return method?.slug === "trade" || trigger === "trade";
};

/*
 * The marks for one way to evolve, the one that says most first: a trade or
 * an item leads, then the level, friendship, a move, a place, a gender, the
 * time of day. With none of them it is something else (a spin, three
 * critical hits): its tip says what.
 */
export const getPokemonDetailEvolutionMarks = (
  summary: PokemonEvolutionEdgeSummary,
): PokemonDetailEvolutionMark[] => {
  const { edge, heldItem, item, knownMove, knownType, method } = summary;
  const time = getTime(edge.time_of_day);
  const type = knownMove?.type ?? knownType;
  const marks: (PokemonDetailEvolutionMark | null)[] = [
    isTrade(summary) ? { kind: "trade" } : null,
    item ? { item, kind: "item" } : null,
    heldItem ? { item: heldItem, kind: "item" } : null,
    edge.minimum_level ? { kind: "level", level: edge.minimum_level } : null,
    method?.slug === "friendship" ? { kind: "friendship" } : null,
    type ? { kind: "type", type } : null,
    edge.location_label ? { kind: "location" } : null,
    edge.gender === "female" || edge.gender === "male"
      ? { gender: edge.gender, kind: "gender" }
      : null,
    time ? { kind: "time", time } : null,
  ];
  const shown = marks
    .filter((mark): mark is PokemonDetailEvolutionMark => mark !== null)
    .slice(0, MAX_MARKS);

  return shown.length ? shown : [{ kind: "other" }];
};

/* One thing an evolution needs, in words, with its mark when it has one. */
export type PokemonDetailEvolutionRequirement = {
  mark: PokemonDetailEvolutionMark | null;
  text: string;
};

const toSentenceCase = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const getTypeOf = ({ knownMove, knownType }: PokemonEvolutionEdgeSummary) =>
  knownMove?.type ?? knownType;

/* The mark one part of the record's words stands for, if any. */
const getRequirementMark = (
  part: string,
  summary: PokemonEvolutionEdgeSummary,
): PokemonDetailEvolutionMark | null => {
  const { edge, heldItem, item } = summary;
  const lower = part.toLowerCase();
  const level = /^level (\d+)/.exec(lower);
  const time = /during (day|dusk|night|full-moon)/.exec(lower);
  const gender = /\b(female|male)\b/.exec(lower);
  const type = getTypeOf(summary);

  if (lower.startsWith("trade")) {
    return { kind: "trade" };
  }

  if (lower.includes("holding") && (heldItem ?? item)) {
    return { item: (heldItem ?? item)!, kind: "item" };
  }

  if (lower.startsWith("use ") && (item ?? heldItem)) {
    return { item: (item ?? heldItem)!, kind: "item" };
  }

  if (level) {
    return { kind: "level", level: Number(level[1]) };
  }

  if (/friendship|affection/.test(lower)) {
    return { kind: "friendship" };
  }

  if (lower.startsWith("knows") && type) {
    return { kind: "type", type };
  }

  if (time) {
    const kind = getTime(time[1]!);

    return kind ? { kind: "time", time: kind } : null;
  }

  if (gender) {
    return { gender: gender[1] as "female" | "male", kind: "gender" };
  }

  if (
    edge.location_label &&
    lower.includes(edge.location_label.toLowerCase())
  ) {
    return { kind: "location" };
  }

  return null;
};

/*
 * What it takes, one thing per line for the tip: the record's
 * "friendship 220+; during night" is "Friendship 220+" and "During night",
 * and "trade holding Metal Coat" is "Trade" and "Holding Metal Coat". Each
 * line has its mark (the item's sprite, the time of day), when there is one.
 */
export const getPokemonDetailEvolutionRequirements = (
  summary: PokemonEvolutionEdgeSummary,
): PokemonDetailEvolutionRequirement[] => {
  const { edge, method } = summary;

  if (!edge.condition_summary) {
    if (edge.minimum_level) {
      return [
        {
          mark: { kind: "level", level: edge.minimum_level },
          text: `Level ${edge.minimum_level}`,
        },
      ];
    }

    return [
      {
        mark: getPokemonDetailEvolutionMarks(summary)[0] ?? null,
        text: method?.name ?? "Condition not recorded",
      },
    ];
  }

  return edge.condition_summary
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part) => {
      const tradeHolding = /^trade (holding .+)$/i.exec(part);

      return tradeHolding ? ["trade", tradeHolding[1]!] : [part];
    })
    .map((part) => ({
      mark: getRequirementMark(part, summary),
      text: toSentenceCase(part),
    }));
};

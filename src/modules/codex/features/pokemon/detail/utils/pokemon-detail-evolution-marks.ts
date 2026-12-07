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

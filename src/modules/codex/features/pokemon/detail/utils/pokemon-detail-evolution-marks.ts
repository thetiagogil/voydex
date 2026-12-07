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
 * One part of the record's words in plain English: `text` when another part
 * already says it is a level-up, `levelUp` when this part has to say it.
 * `levelUp` is left out where the part can't carry it.
 */
type RequirementWording = { levelUp?: string; text: string };

const TIMES: Record<string, { levelUp: string; text: string }> = {
  day: { levelUp: "Level up during the day", text: "During the day" },
  dusk: { levelUp: "Level up at dusk", text: "At dusk" },
  night: { levelUp: "Level up at night", text: "At night" },
};

const VERSION_FAMILIES: Record<string, string> = {
  moon: "Moon and Ultra Moon",
  sun: "Sun and Ultra Sun",
};

const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);

/*
 * The record keeps short notes ("during night", "Moon-family games in
 * Generation VII"), and the tip says them as a player would read them:
 * "Level up at night", "In Generation VII, only in Moon and Ultra Moon".
 */
const getRequirementWording = (
  part: string,
  summary: PokemonEvolutionEdgeSummary,
): RequirementWording => {
  const lower = part.toLowerCase();
  const data = getConditionData(summary);
  const chance =
    typeof data.chance_percent === "number" ? data.chance_percent : null;
  let match: RegExpExecArray | null;

  if ((match = /^during (day|dusk|night)$/.exec(lower))) {
    return TIMES[match[1]!]!;
  }

  if (lower === "during full-moon") {
    return { text: "During a full moon" };
  }

  if (lower === "during rain or fog") {
    return { levelUp: "Level up in rain or fog", text: "In rain or fog" };
  }

  if ((match = /^at (.+)$/.exec(part))) {
    return { levelUp: `Level up at ${match[1]}`, text: `At ${match[1]}` };
  }

  if ((match = /^knows (.+)$/.exec(part))) {
    return {
      levelUp: `Level up knowing ${match[1]}`,
      text: `Knows ${match[1]}`,
    };
  }

  if ((match = /^(friendship|affection|beauty) (\d+\+)$/.exec(lower))) {
    const stat = `${toSentenceCase(match[1]!)} ${match[2]}`;

    return { levelUp: `Level up with ${lowerFirst(stat)}`, text: stat };
  }

  if ((match = /^(sun|moon)-family games( in generation vii)?$/.exec(lower))) {
    const games = VERSION_FAMILIES[match[1]!]!;

    return {
      text: match[2]
        ? `In Generation VII, only in ${games}`
        : `Only in ${games}`,
    };
  }

  if ((match = /^(sandy|trash|plant) cloak female$/.exec(lower))) {
    return { text: `Female, with its ${toSentenceCase(match[1]!)} Cloak` };
  }

  if ((match = /^attack (greater|less) than defense$/.exec(lower))) {
    return {
      text: `Attack ${match[1] === "greater" ? "higher" : "lower"} than Defense`,
    };
  }

  if ((match = /^(.+) in party$/.exec(part))) {
    const what = match[1]!;
    const article = /^[aeiou]/i.test(what) ? "An" : "A";

    return {
      levelUp: `Level up with ${lowerFirst(article)} ${what} in the party`,
      text: `${article} ${what} in the party`,
    };
  }

  if (lower === "empty party slot") {
    return { text: "An empty spot in the party" };
  }

  if (lower === "empty party slot and regular poke ball") {
    return { text: "An empty spot in the party and a spare Poké Ball" };
  }

  if (lower.startsWith("personality/encryption branch")) {
    return { text: "Each Wurmple is set to one at random" };
  }

  if ((match = /^(common|rare) .+ outcome$/.exec(lower))) {
    const odds = chance === null ? "" : ` (${chance} in 100)`;

    return { text: `${match[1] === "common" ? "Usually" : "Rarely"}${odds}` };
  }

  if ((match = /^level (\d+) in battle$/.exec(lower))) {
    return { text: `Level ${match[1]}, at the end of a battle` };
  }

  if ((match = /^(level \d+) with an? (.+) nature group$/i.exec(part))) {
    return {
      text: `${toSentenceCase(match[1]!)} with one of the ${match[2]!.replace(/ Form$/, "")} natures`,
    };
  }

  if (lower === "own tempo rockruff") {
    return { text: "Only a Rockruff with Own Tempo" };
  }

  if (lower === "if it came through an ultra wormhole") {
    return { text: "Only if it came through an Ultra Wormhole" };
  }

  if (lower === "turn system upside down") {
    return { text: "Hold the console upside down" };
  }

  if (lower === "size is preserved") {
    return { text: "It keeps its size" };
  }

  if ((match = /^trade for (.+)$/.exec(part))) {
    return { text: `Trade for a ${match[1]}` };
  }

  if ((match = /^walk (\d+\+) steps using let's go feature$/.exec(lower))) {
    return {
      levelUp: `Level up after walking ${match[1]} steps with it out in Let's Go`,
      text: `Walk ${match[1]} steps with it out in Let's Go`,
    };
  }

  return { text: toSentenceCase(part) };
};

const getConditionData = ({
  edge,
}: PokemonEvolutionEdgeSummary): Record<string, unknown> => {
  const data = edge.condition_data;

  return data && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : {};
};

/*
 * A level-up says so once: "Level 25" already does, and so does "level up
 * holding Razor Claw". Otherwise the first part that can carry it does, in
 * this order: the time of day, the place, the move, then friendship.
 */
const LEVEL_UP_ORDER = [
  /^during (day|dusk|night)$/i,
  /^at /i,
  /^during rain or fog$/i,
  /^knows /i,
  /^(friendship|affection|beauty) /i,
  /in party$/i,
  /^walk /i,
];

/*
 * What it takes, one thing per line for the tip: Umbreon's
 * "friendship 220+; during night" is "Friendship 220+" and "Level up at
 * night", and "trade holding Metal Coat" is "Trade" and "Holding Metal
 * Coat". Each line has its mark (the item's sprite, the time of day), when
 * there is one.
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

  const parts = edge.condition_summary
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part) => {
      const tradeHolding = /^trade (holding .+)$/i.exec(part);

      return tradeHolding ? ["trade", tradeHolding[1]!] : [part];
    });
  const trigger = getConditionData(summary).source_trigger;
  const isLevelUp =
    trigger === "level-up" ||
    (trigger === undefined && method?.slug === "friendship");
  const saysLevelUp = parts.some((part) => /^level (\d+|up)\b/i.test(part));
  const carrier =
    isLevelUp && !saysLevelUp
      ? LEVEL_UP_ORDER.map((pattern) =>
          parts.findIndex((part) => pattern.test(part)),
        ).find((index) => index >= 0)
      : undefined;

  return parts.map((part, index) => {
    const wording = getRequirementWording(part, summary);

    return {
      mark: getRequirementMark(part, summary),
      text:
        index === carrier && wording.levelUp ? wording.levelUp : wording.text,
    };
  });
};

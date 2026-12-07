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

/*
 * A line's mark in the tip: the arrow's marks, and three of its own: a
 * level-up (any line that says "Level up"), which games, and the party.
 * "other" is a special way, one no mark stands for.
 */
export type PokemonDetailEvolutionRequirementMark =
  | PokemonDetailEvolutionMark
  | { kind: "games" }
  | { kind: "levelUp" }
  | { kind: "party" };

/*
 * One thing an evolution needs, in words, with its mark, and the item its
 * words name when the mark is not the item's (a level-up holding Razor
 * Claw), so the item's picture can sit beside its name.
 */
export type PokemonDetailEvolutionRequirement = {
  item?: PokemonEvolutionNamedThing;
  mark: PokemonDetailEvolutionRequirementMark;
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

const getConditionData = ({
  edge,
}: PokemonEvolutionEdgeSummary): Record<string, unknown> => {
  const data = edge.condition_data;

  return data && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : {};
};

const VERSION_FAMILIES: Record<string, string> = {
  moon: "Moon and Ultra Moon",
  sun: "Sun and Ultra Sun",
};

/* A line's mark: the arrow's when it has one, else which games, the party or other. */
const getLineMark = (
  part: string,
  summary: PokemonEvolutionEdgeSummary,
): PokemonDetailEvolutionRequirementMark => {
  const lower = part.toLowerCase();

  if (
    /-family games|generation vii|^in (scarlet|violet|sword|shield)/.test(lower)
  ) {
    return { kind: "games" };
  }

  if (/in party$|party slot/.test(lower)) {
    return { kind: "party" };
  }

  return getRequirementMark(part, summary) ?? { kind: "other" };
};

/*
 * A part that says how to level up rather than what else it takes: the
 * level itself ("Level 25", "level up holding Razor Claw") or a part that
 * goes with it ("knowing Ancient Power", "at Mt. Coronet", "at night"),
 * each as the words that follow "Level up".
 */
type LevelUpPart =
  | { kind: "base"; words: string }
  | { kind: "with"; order: number; words: string };

const LEVEL_UP_TIMES: Record<string, string> = {
  day: "during the day",
  dusk: "at dusk",
  night: "at night",
};

const getLevelUpPart = (part: string): LevelUpPart | null => {
  const lower = part.toLowerCase();
  let match: RegExpExecArray | null;

  if ((match = /^level (\d+)(.*)$/i.exec(part))) {
    const rest = match[2]!
      .replace(/^ in battle$/i, " in a battle")
      .replace(
        /^ with an? (.+?)(?: Form)? nature group$/i,
        " with one of the $1 natures",
      );

    return { kind: "base", words: ` to ${match[1]}${rest}` };
  }

  if ((match = /^level up (.+)$/i.exec(part))) {
    return { kind: "base", words: ` ${match[1]}` };
  }

  if ((match = /^knows (.+)$/.exec(part))) {
    return { kind: "with", order: 0, words: ` knowing ${match[1]}` };
  }

  if ((match = /^at (.+)$/.exec(part))) {
    return { kind: "with", order: 1, words: ` at ${match[1]}` };
  }

  if ((match = /^during (day|dusk|night)$/.exec(lower))) {
    return { kind: "with", order: 2, words: ` ${LEVEL_UP_TIMES[match[1]!]}` };
  }

  if (lower === "during rain or fog") {
    return { kind: "with", order: 3, words: " in rain or fog" };
  }

  return null;
};

/*
 * A part that can say "Level up" for a level-up with nothing else to say
 * it: Crobat's "friendship 220+" is "Level up with friendship 220+".
 */
const getLevelUpCarrier = (part: string): string | null => {
  const lower = part.toLowerCase();
  let match: RegExpExecArray | null;

  if ((match = /^(friendship|affection|beauty) (\d+\+)$/.exec(lower))) {
    return `Level up with ${match[1]} ${match[2]}`;
  }

  if ((match = /^(.+) in party$/.exec(part))) {
    return `Level up with ${/^[aeiou]/i.test(match[1]!) ? "an" : "a"} ${match[1]} in the party`;
  }

  if ((match = /^walk (\d+\+) steps using let's go feature$/.exec(lower))) {
    return `Level up after walking ${match[1]} steps with it out in Let's Go`;
  }

  return null;
};

/*
 * Any other part in plain English: the record keeps short notes
 * ("Moon-family games in Generation VII") and the tip says them as a
 * player reads them ("Only in Moon and Ultra Moon games").
 */
const getRequirementText = (
  part: string,
  summary: PokemonEvolutionEdgeSummary,
): string => {
  const lower = part.toLowerCase();
  const data = getConditionData(summary);
  const chance =
    typeof data.chance_percent === "number" ? data.chance_percent : null;
  let match: RegExpExecArray | null;

  if ((match = /^during (day|dusk|night)$/.exec(lower))) {
    return toSentenceCase(LEVEL_UP_TIMES[match[1]!]!);
  }

  if (lower === "during full-moon") {
    return "During a full moon";
  }

  if (lower === "during rain or fog") {
    return "In rain or fog";
  }

  if ((match = /^knows (.+)$/.exec(part))) {
    return `Knows ${match[1]}`;
  }

  if ((match = /^(friendship|affection|beauty) (\d+\+)$/.exec(lower))) {
    return `${toSentenceCase(match[1]!)} ${match[2]}`;
  }

  if (
    (match = /^(sun|moon)-family games(?: in generation vii)?$/.exec(lower))
  ) {
    const games = VERSION_FAMILIES[match[1]!]!;

    /*
     * Said plainly even where the record adds "in Generation VII": that
     * rule is in force in Generation VII alone (later games have their
     * own), so wherever it shows it holds as it reads.
     */
    return `Only in ${games} games`;
  }

  if ((match = /^(sandy|trash|plant) cloak female$/.exec(lower))) {
    return `Female, with its ${toSentenceCase(match[1]!)} Cloak`;
  }

  if ((match = /^attack (greater|less) than defense$/.exec(lower))) {
    return `Attack ${match[1] === "greater" ? "higher" : "lower"} than Defense`;
  }

  if ((match = /^(.+) in party$/.exec(part))) {
    return `${/^[aeiou]/i.test(match[1]!) ? "An" : "A"} ${match[1]} in the party`;
  }

  if (lower === "empty party slot") {
    return "An empty spot in the party";
  }

  if (lower === "empty party slot and regular poke ball") {
    return "An empty spot in the party and a spare Poké Ball";
  }

  if (lower.startsWith("personality/encryption branch")) {
    return "Each Wurmple is set to one at random";
  }

  if ((match = /^(common|rare) .+ outcome$/.exec(lower))) {
    const odds = chance === null ? "" : ` (${chance} in 100)`;

    return `${match[1] === "common" ? "Usually" : "Rarely"}${odds}`;
  }

  if (lower === "own tempo rockruff") {
    return "Only a Rockruff with Own Tempo";
  }

  if (lower === "if it came through an ultra wormhole") {
    return "Only if it came through an Ultra Wormhole";
  }

  if (lower === "turn system upside down") {
    return "Hold the console upside down";
  }

  if (lower === "size is preserved") {
    return "It keeps its size";
  }

  if ((match = /^trade for (.+)$/.exec(part))) {
    return `Trade for a ${match[1]}`;
  }

  if ((match = /^walk (\d+\+) steps using let's go feature$/.exec(lower))) {
    return `Walk ${match[1]} steps with it out in Let's Go`;
  }

  return toSentenceCase(part);
};

/*
 * What it takes, in the tip's words, one thing per line, all of them
 * needed at once. A level-up is one line that says it all: Rockruff's
 * "Level 25; during night" is "Level up to 25 at night", Sneasel's "level
 * up holding Razor Claw; during night" is "Level up holding Razor Claw at
 * night", Leafeon's "at Eterna Forest" is "Level up at Eterna Forest".
 * What it needs besides is a line of its own: Umbreon is "Friendship 220+"
 * and "Level up at night". With nothing else to say it, friendship does:
 * "Level up with friendship 220+". Each line has its mark (the item's
 * sprite, the time of day), when there is one.
 */
export const getPokemonDetailEvolutionRequirements = (
  summary: PokemonEvolutionEdgeSummary,
): PokemonDetailEvolutionRequirement[] => {
  const { edge, method } = summary;

  if (!edge.condition_summary) {
    if (edge.minimum_level) {
      return [
        {
          mark: { kind: "levelUp" },
          text: `Level up to ${edge.minimum_level}`,
        },
      ];
    }

    return [
      {
        mark: getPokemonDetailEvolutionMarks(summary)[0] ?? { kind: "other" },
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
  const levelUpParts = parts.map(getLevelUpPart);
  const base = levelUpParts.findIndex((part) => part?.kind === "base");
  const isLevelUp =
    base >= 0 ||
    trigger === "level-up" ||
    (trigger === undefined && method?.slug === "friendship");

  if (!isLevelUp) {
    return parts.map((part) => ({
      mark: getLineMark(part, summary),
      text: getRequirementText(part, summary),
    }));
  }

  const withParts = levelUpParts
    .map((part, index) => ({ index, part }))
    .filter(
      (
        entry,
      ): entry is { index: number; part: LevelUpPart & { kind: "with" } } =>
        entry.part?.kind === "with",
    )
    .toSorted((a, b) => a.part.order - b.part.order);
  const lineParts = [
    ...(base >= 0 ? [base] : []),
    ...withParts.map(({ index }) => index),
  ];

  /* Nothing says how to level up: the first part that can carry it does. */
  if (!lineParts.length) {
    const carrier = parts.findIndex((part) => getLevelUpCarrier(part));

    return parts.map((part, index) =>
      index === carrier
        ? { mark: { kind: "levelUp" }, text: getLevelUpCarrier(part)! }
        : {
            mark: getLineMark(part, summary),
            text: getRequirementText(part, summary),
          },
    );
  }

  const first = Math.min(...lineParts);
  const holding =
    base >= 0 && /^level up holding /i.test(parts[base]!)
      ? (summary.heldItem ?? summary.item)
      : null;
  const levelUpLine: PokemonDetailEvolutionRequirement = {
    ...(holding ? { item: holding } : {}),
    mark: { kind: "levelUp" },
    text: `Level up${[
      ...(base >= 0 ? [levelUpParts[base]!.words] : []),
      ...withParts.map(({ part }) => part.words),
    ].join("")}`,
  };

  return parts.flatMap((part, index) => {
    if (index === first) {
      return [levelUpLine];
    }

    if (lineParts.includes(index)) {
      return [];
    }

    return [
      {
        mark: getLineMark(part, summary),
        text: getRequirementText(part, summary),
      },
    ];
  });
};

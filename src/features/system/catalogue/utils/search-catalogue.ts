import type { CatalogueEntry, CatalogueFamily } from "../types";

export type CatalogueMatch = {
  entry: CatalogueEntry;
  family: CatalogueFamily;
  score: number;
};

/* Words that say nothing about a job. */
const fillerWords = new Set(
  "a an and any as at by for from i in into is it its my of on one or our that the thing this to up with you your".split(
    " ",
  ),
);

/* "Picking", "picked" and "picks" all find "pick". */
const toStem = (word: string) => {
  if (word.length < 4) return word;

  return word
    .replace(/ies$/, "y")
    .replace(/(?:ing|ed)$/, "")
    .replace(/(?<!s)s$/, "")
    .replace(/([b-df-hj-km-np-rtv-z])\1$/, "$1")
    .replace(/(?<=.{4})e$/, "");
};

/* Pokémon reads as pokemon. */
const toPlain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/* "TextLink" reads as "text link". */
const toWords = (text: string) =>
  toPlain(text.replace(/([a-z0-9])([A-Z])/g, "$1 $2"))
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !fillerWords.has(word))
    .map(toStem);

const joinedName = (text: string) => toPlain(text).replace(/[^a-z0-9]/g, "");

/* What a word found in each part of a row is worth. */
const weights = { job: 5, name: 4, options: 1 } as const;

const scoreWord = (
  word: string,
  parts: Record<keyof typeof weights, string[]>,
) =>
  Object.entries(weights)
    .map(([part, weight]) => {
      const words = parts[part as keyof typeof weights];

      if (words.includes(word)) return weight;

      /* The start of a longer word is a weaker match ("calend", "sel"). */
      return word.length > 2 && words.some((other) => other.startsWith(word))
        ? weight / 2
        : 0;
    })
    .reduce((sum, value) => sum + value, 0);

/* A primitive a shared piece wraps ("The sheet primitive"): screens use the piece. */
const isPrimitive = (entry: CatalogueEntry) => /\bprimitive\b/i.test(entry.job);

/*
 * The rows that best fit the words of a job, a component's name or an
 * option, best first. A word few rows hold says more than one many do, and
 * a row must hold at least half the words asked for, so a stray shared word
 * is no match. A component's exact name comes first, and a primitive after
 * the piece that wraps it.
 */
export const searchCatalogue = (
  catalogue: readonly CatalogueFamily[],
  query: string,
): CatalogueMatch[] => {
  const words = [...new Set(toWords(query))];
  const wholeName = joinedName(query);

  if (!words.length) return [];

  const rows = catalogue.flatMap((family) =>
    family.entries.map((entry) => {
      const parts = {
        job: toWords(entry.job),
        name: toWords(entry.names.join(" ") || (entry.use ?? "")),
        options: toWords(entry.options.join(" ")),
      };

      return {
        entry,
        family,
        scores: words.map((word) => scoreWord(word, parts)),
      };
    }),
  );
  const rarity = words.map((_, index) => {
    const holders = rows.filter(({ scores }) => scores[index]).length;

    return Math.log(1 + rows.length / Math.max(1, holders));
  });

  return rows
    .map(({ entry, family, scores }) => {
      const found = scores.filter(Boolean).length;
      const total = scores.reduce(
        (sum, score, index) => sum + score * rarity[index],
        0,
      );
      const wordScore =
        found * 2 >= words.length ? (total * found) / words.length : 0;
      const named = entry.names.findIndex(
        (name) => joinedName(name) === wholeName,
      );

      return {
        entry,
        family,
        /* The component a row is about, then one of its parts. */
        score: isPrimitive(entry)
          ? wordScore * 0.75
          : wordScore + (named === 0 ? 1000 : named > 0 ? 500 : 0),
      };
    })
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score);
};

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

/* "a Button" names `Button`, and "text link" names `TextLink`. */
const joinedName = (text: string) =>
  toPlain(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => !fillerWords.has(word))
    .join("");

/* What a word found in each part of a row is worth. */
const weights = { job: 5, name: 4, parts: 1.5, options: 1 } as const;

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

/* A piece for one kind of place comes after one for any, and a part of another piece last. */
const levelWeights = { first: 1, special: 0.9, inside: 0.75 } as const;

/*
 * The rows that best fit the words of a job, a component's name or an
 * option, best first. A word few rows hold says more than one many do, and
 * a row must hold at least half the words asked for, so a stray shared word
 * is no match. A component's exact name comes first, then a name among a
 * row's parts, then a job in its own words, and a part after the piece that draws it.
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
        job: toWords([entry.job, ...(entry.also ?? [])].join(" ")),
        name: toWords(entry.names[0] ?? entry.use ?? ""),
        /* A family of parts (`ComboboxEmpty`) says little about its job. */
        parts: toWords(entry.names.slice(1).join(" ")),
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

      const isWholeJob = [entry.job, ...(entry.also ?? [])].some(
        (job) => toWords(job).join(" ") === toWords(query).join(" "),
      );
      /* A name's own rows stay in the list's order, main piece first. */
      const nameScore = named === 0 ? 2000 : named > 0 ? 1000 : 0;

      return {
        entry,
        family,
        score:
          entry.level === "inside"
            ? wordScore * levelWeights.inside
            : nameScore ||
              (isWholeJob ? 500 : 0) +
                wordScore * levelWeights[entry.level ?? "first"],
      };
    })
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score);
};

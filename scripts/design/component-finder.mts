import { describeComponents } from "@/features/system/catalogue/utils/describe-components";
import type { CatalogueMatch } from "@/features/system/catalogue/utils/search-catalogue";
import type { CatalogueFamily } from "@/features/system/catalogue/types";

import { listDir } from "./component-list.mjs";

/* How many of the best rows are worth reading. */
export const shownMatches = 4;

const describeMatch = (
  { entry, family }: CatalogueMatch,
  fileOf: (name: string) => string | undefined,
) => {
  const files = [
    ...new Set(entry.names.map(fileOf).filter((file) => file !== undefined)),
  ];

  return [
    `${describeComponents(entry)}  [${family.title}]`,
    ...(entry.level === "inside"
      ? ["  Part     Another piece draws it. A screen never uses it itself."]
      : []),
    `  Job      ${entry.job}`,
    `  Options  ${entry.options.join("\n           ")}`,
    `  Phone    ${entry.phone}`,
    `  Never    ${entry.never.join("\n           ")}`,
    ...(files.length ? [`  File     ${files.join("\n           ")}`] : []),
  ].join("\n");
};

/* What `npm run components:find` prints for a search. */
export const describeSearch = ({
  catalogue,
  fileOf,
  matches,
  query,
}: {
  catalogue: readonly CatalogueFamily[];
  fileOf: (name: string) => string | undefined;
  matches: readonly CatalogueMatch[];
  query: string;
}) => {
  if (!matches.length) {
    return [
      `No component found for "${query}".`,
      "Try other words for the job, or look through the family that fits:",
      ...catalogue.map(
        (family) => `  ${family.title.padEnd(26)}${listDir}/${family.id}.md`,
      ),
    ].join("\n");
  }

  const rest = matches.length - shownMatches;

  return [
    ...matches
      .slice(0, shownMatches)
      .map((match) => describeMatch(match, fileOf)),
    ...(rest > 0
      ? [`${rest} weaker ${rest === 1 ? "match" : "matches"} not shown.`]
      : []),
  ].join("\n\n");
};

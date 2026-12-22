import type { CatalogueEntry, CatalogueFamily } from "../types";

export type FamilyLevelId = "first" | "special" | "inside";

type FamilyLevel = {
  id: FamilyLevelId;
  title: string;
  note: string;
  entries: readonly CatalogueEntry[];
};

const levels = [
  {
    id: "first",
    title: "Use these first",
    note: "Jobs any screen can have.",
  },
  {
    id: "special",
    title: "Special cases",
    note: "Only when the job is exactly this one.",
  },
  {
    id: "inside",
    title: "Inside parts",
    note: "Drawn by the pieces above. A screen never uses one itself.",
  },
] as const;

/* A family's rows by how freely a screen may reach for them, empty levels left out. */
export const readFamilyLevels = ({
  entries,
}: CatalogueFamily): readonly FamilyLevel[] =>
  levels
    .map((level) => ({
      ...level,
      entries: entries.filter((entry) => (entry.level ?? "first") === level.id),
    }))
    .filter((level) => level.entries.length);

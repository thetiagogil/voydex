import type { CatalogueFamily } from "../types";

/* The row with this id and its family. A pointer to no row is a mistake in the catalogue. */
export const findEntry = (
  catalogue: readonly CatalogueFamily[],
  id: string,
) => {
  for (const family of catalogue) {
    const entry = family.entries.find((row) => row.id === id);

    if (entry) return { entry, family };
  }

  throw new Error(`No row "${id}" in the catalogue.`);
};

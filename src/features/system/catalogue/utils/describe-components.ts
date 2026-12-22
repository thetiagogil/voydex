import type { CatalogueEntry } from "../types";

/* The components that do a job, as the list and the gallery name them. */
export const describeComponents = (entry: CatalogueEntry) =>
  entry.use ?? entry.names.map((name) => `\`${name}\``).join(", ");

/* Its main piece alone, for a short pointer to the row. */
export const describeMainPiece = (entry: CatalogueEntry) =>
  entry.names.length ? `\`${entry.names[0]}\`` : describeComponents(entry);

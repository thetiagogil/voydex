import type { CatalogueEntry } from "../types";

const code = (name: string) => `\`${name}\``;

/* The components that do a job, as the list and the gallery name them. */
export const describeComponents = (entry: CatalogueEntry) => {
  const components = entry.use ?? entry.names.map(code).join(", ");

  return entry.from ? `${components} (${code(entry.from)})` : components;
};

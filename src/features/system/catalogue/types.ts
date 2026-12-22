/* A backticked word in any of these strings is code: a component or an option. */

/* One job, and the shared piece that does it. */
export type CatalogueEntry = {
  /* Its address in the gallery and its sample's key, unique in the catalogue. */
  id: string;
  job: string;
  /* Other words people search this job by ("modal"), for the search alone. */
  also?: readonly string[];
  /* The components that do the job, the main one first. None for a class. */
  names: readonly string[];
  /* The same names in words, where a bare list doesn't say how to use them. */
  use?: string;
  /* Where it lives, when that isn't `src/shared/components`. */
  from?: "mainline/shared" | "reference";
  /* Its variants, sizes and what each is for. */
  options: readonly string[];
  /* What a phone changes, or "Same on a phone." */
  phone: string;
  /* What people reach for instead, and shouldn't. */
  never: readonly string[];
};

export type CatalogueFamily = {
  /* Its reference file's name and, in `src/shared/components`, its folder. */
  id: string;
  title: string;
  intro?: string;
  entries: readonly CatalogueEntry[];
};

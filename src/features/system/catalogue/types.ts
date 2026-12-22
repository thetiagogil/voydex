/* A backticked word in any of these strings is code: a component or an option. */

/* One job, and the shared piece that does it. */
export type CatalogueEntry = {
  /* Its address in the gallery and its sample's key, unique in the catalogue. */
  id: string;
  /*
   * Left out, any screen can have the job, so look here first. `special`: only
   * one kind of place has it. `inside`: another shared piece draws it, a
   * screen never does.
   */
  level?: "special" | "inside";
  job: string;
  /* Other words people search this job by ("modal"), for the search alone. */
  also?: readonly string[];
  /* The components that do the job, the main one first. None for a class. */
  names: readonly string[];
  /* The same names in words, where a bare list doesn't say how to use them. */
  use?: string;
  /* Its variants, sizes and what each is for. */
  options: readonly string[];
  /* What a phone changes, or "Same on a phone." */
  phone: string;
  /* What people reach for instead, and shouldn't. */
  never: readonly string[];
};

/* "Which one?" for pieces that look alike: when to use each. */
export type CatalogueGuide = {
  question: string;
  picks: readonly {
    when: string;
    /* The row to use, of this family or another. */
    id: string;
    /* What to use, when it isn't simply the row's main piece. */
    use?: string;
  }[];
};

export type CatalogueFamily = {
  /* Its reference file's name and, in `src/shared/components`, its folder. */
  id: string;
  title: string;
  intro?: string;
  /* The folder its pieces live in (the primitives of any family are in `ui`). */
  home: string;
  guides?: readonly CatalogueGuide[];
  /* Rows people look for here that live with another family. */
  seeAlso?: readonly string[];
  entries: readonly CatalogueEntry[];
};

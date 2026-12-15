/* What a Pokémon's tip says about it, wherever it is drawn. */
export type PokemonTipFacts = {
  /* The quiet words beside its name: "Lv. 48", "#006", "National #001". */
  detail?: string | null;
  imageUrl: string | null;
  /* Its own name, its form's where it has one ("Galarian Meowth"). */
  name: string;
  /*
   * Facts about it where it is drawn, a row each under the head: where a
   * place has it and at what levels ("Surfing", "Lv. 5–35").
   */
  rows?: readonly { chip: string | null; name: string }[];
  /* Every type it has, in order: the first tints the card. */
  typeSlugs: readonly (string | null | undefined)[];
};

/*
 * A card's Pokémon tip says what its words leave out (a form's full name,
 * its other number); the card's own picture and types fill in the rest.
 */
export type PokemonCardTip = Pick<PokemonTipFacts, "detail" | "name">;

/* A card's tip where all it leaves out is a form's full name, if it has one. */
export const toFormNameTip = (
  formName: string | null | undefined,
): PokemonCardTip | null => (formName ? { name: formName } : null);

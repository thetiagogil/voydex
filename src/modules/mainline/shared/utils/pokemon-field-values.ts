import type { PokemonFieldValues } from "@/modules/mainline/shared/types";

/* Nothing filled in: what a new Pokémon, or a Plan's, starts from. */
export const emptyPokemonFieldValues: PokemonFieldValues = {
  abilityId: "",
  ballItemId: "",
  gender: "unknown",
  hasGigantamaxFactor: false,
  heldItemId: "",
  isShiny: false,
  level: "",
  metLevel: "",
  metLocation: ["", ""],
  moveIds: ["", "", "", ""],
  natureId: "",
  nickname: "",
  notes: "",
  teraTypeId: "",
};

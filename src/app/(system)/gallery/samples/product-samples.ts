import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";

import { mainlineSamples } from "./mainline-samples";
import { pokemonAndGamesSamples } from "./pokemon-and-games-samples";
import { sharedWithPokemonSamples } from "./shared-with-pokemon-samples";

/*
 * The looks of the product's own pieces. They live beside the route, since
 * only a route may use a global feature (the gallery) and a product module
 * together.
 */
export const productSamples: GallerySamples = {
  ...mainlineSamples,
  ...pokemonAndGamesSamples,
  ...sharedWithPokemonSamples,
};

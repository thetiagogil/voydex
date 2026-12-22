import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  pokemonTypeSlugs,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";

const toType = (slug: PokemonTypeSlug) => ({
  name: `${slug[0].toUpperCase()}${slug.slice(1)}`,
  slug,
});

export const everyType = pokemonTypeSlugs.map(toType);

const toPokemon = (
  slug: string,
  name: string,
  number: number,
  typeSlugs: PokemonTypeSlug[],
) => ({
  imageUrl: getPokemonFormImageUrl({ name, slug }),
  name,
  number: formatPokedexNumber(number),
  typeSlugs,
  types: typeSlugs.map(toType),
});

/* The Pokémon the gallery's samples are drawn with. */
export const samplePokemon = {
  alolanRaichu: toPokemon("alolan-raichu", "Alolan Raichu", 26, [
    "electric",
    "psychic",
  ]),
  charizard: toPokemon("charizard", "Charizard", 6, ["fire", "flying"]),
  corviknight: toPokemon("corviknight", "Corviknight", 823, [
    "flying",
    "steel",
  ]),
  dragapult: toPokemon("dragapult", "Dragapult", 887, ["dragon", "ghost"]),
  flapple: toPokemon("flapple", "Flapple", 841, ["grass", "dragon"]),
  megaCharizardX: toPokemon("mega-charizard-x", "Mega Charizard X", 6, [
    "fire",
    "dragon",
  ]),
  megaCharizardY: toPokemon("mega-charizard-y", "Mega Charizard Y", 6, [
    "fire",
    "flying",
  ]),
  toxtricity: toPokemon("toxtricity", "Toxtricity", 849, [
    "electric",
    "poison",
  ]),
  umbreon: toPokemon("umbreon", "Umbreon", 197, ["dark"]),
};

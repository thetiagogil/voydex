import type { PokemonDetailGenerationPokedexEntry } from "@/modules/mainline/features/codex/pokemon/detail/types";
import {
  formatPokedexName,
  formatPokedexNumber,
} from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { getVersionGroupShortName } from "@/modules/reference/features/games/utils/game-display";
import type { VersionGroup } from "@/modules/reference/types";

export type PokemonDetailDexNumber = {
  key: string;
  /* "Kanto", or the whole name where "New" alone would say nothing. */
  name: string;
  numberLabel: string;
  pokedexSlug: string;
  /* The group whose Pokédex page the number opens. */
  versionGroupSlug: string;
};

export type PokemonDetailDexNumberGroup = {
  /* The games the numbers are for; null when one line serves them all. */
  gameName: string | null;
  numbers: PokemonDetailDexNumber[];
};

const getShortPokedexName = (name: string) =>
  name === "New Pokédex" ? name : name.replace(/ Pokédex$/, "");

/*
 * The Pokémon's number in each regional Pokédex of the generation (the
 * National one stands beside its name). Two games can number one Pokédex
 * differently, as Sun and Moon and their sequels do Alola's: then each game
 * gets its own line with all its numbers, so a line never reads as if a
 * Pokédex left the Pokémon out.
 */
export const getPokemonDetailDexNumbers = ({
  pokedexEntries,
  versionGroups,
}: {
  pokedexEntries: readonly PokemonDetailGenerationPokedexEntry[];
  /* The generation's groups in release order. */
  versionGroups: readonly Pick<VersionGroup, "name" | "slug">[];
}): PokemonDetailDexNumberGroup[] => {
  const numbers = pokedexEntries
    .flatMap(({ entry, pokedex, versionGroupSlug }) =>
      pokedex && pokedex.pokedex_kind !== "national"
        ? [{ entry, pokedex, versionGroupSlug }]
        : [],
    )
    .sort(
      (first, second) => first.pokedex.sort_order - second.pokedex.sort_order,
    )
    .map(({ entry, pokedex, versionGroupSlug }): PokemonDetailDexNumber => ({
      key: `${versionGroupSlug}:${pokedex.slug}:${entry.pokedex_number}`,
      name: getShortPokedexName(formatPokedexName(pokedex.name)),
      numberLabel: formatPokedexNumber(entry.pokedex_number),
      pokedexSlug: pokedex.slug,
      versionGroupSlug,
    }));

  if (!numbers.length) {
    return [];
  }

  /* One for each Pokédex and number: two games that agree say it once. */
  const distinct = numbers.filter(
    (number, index) =>
      numbers.findIndex(
        (other) =>
          other.name === number.name &&
          other.numberLabel === number.numberLabel,
      ) === index,
  );

  if (new Set(distinct.map((number) => number.name)).size === distinct.length) {
    return [{ gameName: null, numbers: distinct }];
  }

  return versionGroups.flatMap((versionGroup) => {
    const ofGame = numbers.filter(
      (number) => number.versionGroupSlug === versionGroup.slug,
    );

    return ofGame.length
      ? [
          {
            gameName: getVersionGroupShortName(versionGroup.name),
            numbers: ofGame,
          },
        ]
      : [];
  });
};

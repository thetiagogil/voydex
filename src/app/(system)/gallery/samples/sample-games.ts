import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import type { GameShelfGame } from "@/modules/reference/features/games/types";

const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

const toGame = (
  slug: string,
  shortName: string,
  generation: number,
  regionName: string,
  releaseYear: number,
): GameShelfGame => ({
  coverImageUrl: getGameCoverImageUrlBySlug(slug),
  generation: {
    id: generation,
    name: `Generation ${numerals[generation - 1]}`,
    numeral: numerals[generation - 1],
    number: generation,
  },
  id: generation,
  name: `Pokémon ${shortName}`,
  platformNames: [],
  regionName,
  releaseYear,
  shortName,
  slug,
  versionGroupSlug: slug,
});

/* One game of each generation, in release order, as the shelf wants them. */
export const sampleGames = {
  red: toGame("red", "Red", 1, "Kanto", 1996),
  crystal: toGame("crystal", "Crystal", 2, "Johto", 2000),
  emerald: toGame("emerald", "Emerald", 3, "Hoenn", 2004),
  platinum: toGame("platinum", "Platinum", 4, "Sinnoh", 2008),
  black: toGame("black", "Black", 5, "Unova", 2010),
  x: toGame("x", "X", 6, "Kalos", 2013),
  sun: toGame("sun", "Sun", 7, "Alola", 2016),
  sword: toGame("sword", "Sword", 8, "Galar", 2019),
  scarlet: toGame("scarlet", "Scarlet", 9, "Paldea", 2022),
};

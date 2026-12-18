/*
 * Text as a search reads it: no case and no accents, so "pokemon" finds
 * "Pokémon" and "pokedex" finds "Pokédex".
 */
export const toSearchText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const POKEMON_NAME_PREFIX_PATTERN = /^Pok(?:e|é)mon\s+/i;

export const getGameInitials = (name: string) => {
  const displayName = name.replace(POKEMON_NAME_PREFIX_PATTERN, "");
  const words = displayName.match(/[A-Za-z0-9]+/g) ?? [];

  return (words.length ? words : [displayName])
    .slice(0, 2)
    .map((word) => word.slice(0, 1))
    .join("")
    .toUpperCase();
};

/* "Pokémon Sword" reads as "Sword" on shelves, switches and crumbs. */
export const getGameShortName = (name: string) => {
  return name.replace(POKEMON_NAME_PREFIX_PATTERN, "");
};

const versionListFormatter = new Intl.ListFormat("en", {
  style: "long",
  type: "conjunction",
});

/*
 * A version group's name as a path or a page reads it: "Red / Blue" is "Red
 * and Blue" (a slash in a path divides its steps); "Pokémon Legends:
 * Arceus" is "Legends: Arceus".
 */
export const getVersionGroupShortName = (name: string) => {
  return versionListFormatter.format(getGameShortName(name).split(" / "));
};

const generationNumerals = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
];

/* A generation's number as its name: 3 reads "Generation III". */
export const formatGenerationName = (generation: number) => {
  return `Generation ${generationNumerals[generation - 1] ?? generation}`;
};

/* "Generation VIII" reads as "VIII" beside a row's "Generation" label. */
export const getGenerationNumeral = (generationName: string) => {
  return generationName.replace(/^Generation\s+/, "");
};

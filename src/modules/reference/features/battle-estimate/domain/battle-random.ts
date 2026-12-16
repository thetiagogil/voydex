/*
 * A seeded random number source (mulberry32), so the same battle always
 * plays out the same way: the estimate never changes between two looks at
 * the same team, and tests can check exact outcomes.
 */
export type Random = () => number;

export const createRandom = (seed: number): Random => {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;

    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

/* A number for a text, to seed a battle by who is in it. */
export const hashSeed = (text: string) => {
  let hash = 2166136261;

  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }

  return hash >>> 0;
};

/* True with the given odds (0 to 1). */
export const roll = (random: Random, chance: number) =>
  chance >= 1 || (chance > 0 && random() < chance);

export const pickOne = <Item>(random: Random, items: readonly Item[]) =>
  items[Math.floor(random() * items.length)];

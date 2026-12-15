import { countWord, type StoryDuel } from "./story-battle-reading";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

/*
 * The levels and the types behind a role, in one line: "Above all four, no
 * type against it", "Above all four, but two hit it 2×", "34 levels below
 * it, and weak to it". Levels lead, as they weigh most; without your level
 * it says the types alone.
 */
export const getRoleLine = (duels: StoryDuel[]) => {
  const count = duels.length;
  const takers = duels.filter((duel) => duel.takesHit).length;
  const typesWords =
    takers === 0
      ? "no type against it"
      : count === 1
        ? "weak to it"
        : `${countWord(takers)} hit it 2×`;
  const gaps = duels.flatMap((duel) => (duel.gap === null ? [] : [duel.gap]));

  if (!count || gaps.length < count) {
    return typesWords[0].toUpperCase() + typesWords.slice(1);
  }

  const above = gaps.filter((gap) => gap > 0).length;
  const below = gaps.filter((gap) => gap < 0).length;
  const leadsAbove = above >= below;
  const all = count === 2 ? "both" : `all ${countWord(count)}`;
  const levelsWords =
    count === 1
      ? gaps[0] === 0
        ? "Level with it"
        : `${plural(Math.abs(gaps[0]), "level")} ${gaps[0] > 0 ? "above" : "below"} it`
      : above === count
        ? `Above ${all}`
        : below === count
          ? `Below ${all}`
          : above === 0 && below === 0
            ? `Level with ${all}`
            : leadsAbove
              ? `Above ${countWord(above)} of ${countWord(count)}`
              : `Below ${countWord(below)} of ${countWord(count)}`;
  /* Levels and types that pull apart take "but"; that agree, "and" or a comma. */
  const joiner = leadsAbove
    ? takers
      ? ", but "
      : ", "
    : takers
      ? ", and "
      : ", but ";

  return `${levelsWords}${joiner}${typesWords}`;
};

/* "5 levels below Comet", "Same level as Comet": a duel the levels decide. */
export const getDuelLevelWords = (gap: number | null, name: string) =>
  gap === null
    ? "No level recorded"
    : gap === 0
      ? `Same level as ${name}`
      : `${plural(Math.abs(gap), "level")} ${gap > 0 ? "below" : "above"} ${name}`;

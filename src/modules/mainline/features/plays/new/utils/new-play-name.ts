import { getDefaultPlayName } from "@/modules/mainline/features/plays/shared/utils/new-play-input";

/*
 * What New Play's name field holds: the name you typed, else the picked
 * game's default ("Blue Journey"), so it follows the game until you type.
 */
export const getNewPlayName = (
  typedName: string | null,
  gameShortName: string | undefined,
) => typedName ?? (gameShortName ? getDefaultPlayName(gameShortName) : "");

/*
 * What is left of the typed name when the game changes. A name of your own
 * stays. An empty field, or one typed back to the old game's default, is no
 * name of yours, so it follows the new game.
 */
export const keepTypedPlayName = (
  typedName: string | null,
  previousGameShortName: string | undefined,
) => {
  const name = typedName?.trim();

  if (!name) return null;

  return previousGameShortName &&
    name === getDefaultPlayName(previousGameShortName)
    ? null
    : typedName;
};

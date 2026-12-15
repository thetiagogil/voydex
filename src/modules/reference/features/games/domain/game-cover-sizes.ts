import gameCoverSizes from "./game-cover-sizes.json";

/*
 * How many pixels wide and tall each game's stored cover is (voydex-assets,
 * `games/covers`), by the game's slug: a Game Boy box is square, a DS or 3DS
 * case a little wider than tall, a Switch case tall. Knowing it before the
 * cover loads lets a cover hold its place from the first paint, at exactly
 * the size the loaded art takes. `npm run assets:check` holds the list to
 * the files.
 */
export type GameCoverPixelSize = { height: number; width: number };

const sizeBySlug = new Map<string, readonly number[]>(
  Object.entries(gameCoverSizes),
);

export const getGameCoverPixelSize = (
  gameSlug: string | null | undefined,
): GameCoverPixelSize | null => {
  const [width, height] = (gameSlug && sizeBySlug.get(gameSlug)) || [];

  return width && height ? { height, width } : null;
};

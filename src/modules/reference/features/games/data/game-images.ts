import { getReferenceAssetUrl } from "@/modules/reference/shared/data/reference-assets";
import type { ReferenceRow } from "@/shared/types/database-helpers";

type Game = ReferenceRow<"games">;

/* A game's cover on the voydex-assets site, by its slug. */
export const getGameCoverImageUrlBySlug = (gameSlug: string): string | null =>
  getReferenceAssetUrl(`games/covers/${gameSlug}.webp`);

/* The slug of the game a cover's address is for, read back from it. */
export const getGameCoverSlug = (coverImageUrl: string | null): string | null =>
  coverImageUrl?.match(/\/games\/covers\/([^/]+)\.webp$/)?.[1] ?? null;

export const getGameCoverImageUrl = (game: Game): string | null =>
  getGameCoverImageUrlBySlug(game.slug);

"use client";

import { useState } from "react";

import { CollectionGameSheet } from "@/modules/mainline/shared/components/collection-game-sheet";
import type { HomeCover } from "@/modules/mainline/features/home/types";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { cn } from "@/shared/utils/cn";

/*
 * The profile's row of covers, the games you've played, the latest first:
 * one opens its sheet in place, as it does in the Collection's Games, so a
 * game does the same thing on every page.
 */
export const HomeGames = ({ covers }: { covers: HomeCover[] }) => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openEntry =
    covers.find((cover) => cover.entry?.game.slug === openSlug)?.entry ?? null;

  return (
    <>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {covers.map((cover, index) => {
          const { entry } = cover;
          const art = (
            <GameCover
              alt={entry ? "" : cover.gameName}
              coverImageUrl={cover.coverImageUrl}
              gameName={cover.gameName}
              gameSlug={cover.gameSlug ?? undefined}
              size="token"
            />
          );

          return (
            <li
              key={cover.gameSlug ?? cover.gameName}
              /* One row: three on a phone, five from 640px. */
              className={cn(
                "grid place-items-center",
                index >= 3 && "max-sm:hidden",
              )}
            >
              {entry ? (
                <button
                  type="button"
                  aria-label={cover.gameName}
                  aria-haspopup="dialog"
                  onClick={() => setOpenSlug(entry.game.slug)}
                  className="focus-ring rounded-sm transition-transform duration-200 motion-safe:hover:-translate-y-1"
                >
                  {art}
                </button>
              ) : (
                art
              )}
            </li>
          );
        })}
      </ul>

      <CollectionGameSheet
        entry={openEntry}
        onOpenChange={(open) => {
          if (!open) setOpenSlug(null);
        }}
      />
    </>
  );
};

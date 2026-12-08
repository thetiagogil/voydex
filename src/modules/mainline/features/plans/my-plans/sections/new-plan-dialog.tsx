"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { appRoutes } from "@/config/routes";
import { useGameCatalogue } from "@/modules/reference/features/games/client/game-catalogue";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import type { GameShelfGame } from "@/modules/reference/features/games/types";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { Spinner } from "@/shared/components/ui/spinner";

type NewPlanDialogProps = {
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/*
 * Where a picked cover opens the Planner: its game, and the version itself
 * when the game has two (you play Scarlet, so the Plan is for Scarlet).
 */
export const getNewPlanPath = (game: GameShelfGame, games: GameShelfGame[]) => {
  const versions = games.filter(
    (other) => other.versionGroupSlug === game.versionGroupSlug,
  );

  return appRoutes.mainlinePlanNew(
    game.versionGroupSlug,
    versions.length > 1 ? game.slug : undefined,
  );
};

/*
 * New Plan: the game first, on the same shelf as New Play, since a Plan
 * means nothing without it. A tap opens the Team Planner on that game; the
 * page stays, its cover picked, until the Planner replaces it.
 */
export const NewPlanDialog = ({ onOpenChange, open }: NewPlanDialogProps) => {
  const router = useRouter();
  const catalogue = useGameCatalogue();
  const [picked, setPicked] = useState<string | null>(null);

  const pick = (games: GameShelfGame[], slug: string | null) => {
    const game = games.find((candidate) => candidate.slug === slug);

    if (!game) return;

    setPicked(game.slug);
    router.push(getNewPlanPath(game, games));
  };

  return (
    <OverlayDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setPicked(null);
        onOpenChange(next);
      }}
      size="2xl"
      title="New Plan"
      description="Pick the game you're planning a team for."
    >
      {catalogue.status === "ready" ? (
        <GameShelfPicker
          ariaLabel="Games"
          games={catalogue.data.games}
          value={picked}
          onValueChange={(slug) => pick(catalogue.data.games, slug)}
        />
      ) : catalogue.status === "loading" ? (
        <div className="flex min-h-40 items-center justify-center">
          <Spinner
            aria-label="Loading games"
            className="text-progress size-7"
          />
        </div>
      ) : (
        <p className="copy-body text-ink-2">
          The games couldn&apos;t load. Check your connection and try again.
        </p>
      )}
    </OverlayDialog>
  );
};

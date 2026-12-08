"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { appRoutes } from "@/config/routes";
import {
  PickCardClose,
  PickCardStage,
  pickCardBodyClassName,
  pickCardClassName,
  pickCardFootButtonClassName,
  pickCardFootClassName,
} from "@/modules/mainline/shared/components/pick-card";
import { useGameCatalogue } from "@/modules/reference/features/games/client/game-catalogue";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import type { GameShelfGame } from "@/modules/reference/features/games/types";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { Button } from "@/shared/components/ui/button";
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

/* The game, on New Play's card: its question, its shelf, its foot. */
const NewPlanCard = ({
  games,
  onClose,
}: {
  games: GameShelfGame[] | null;
  onClose: () => void;
}) => {
  const router = useRouter();
  const titleId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const game = games?.find((candidate) => candidate.slug === picked) ?? null;

  return (
    <section
      aria-labelledby={titleId}
      data-slot="card"
      className={pickCardClassName}
    >
      <PickCardClose label="Close New Plan" onClose={onClose} />
      <div className={pickCardBodyClassName}>
        <PickCardStage fill castClassName="min-h-6">
          {/* Where New Play has its steps: a Plan asks one thing. */}
          <div aria-hidden className="mt-4 h-9" />
          <div className="px-6 pt-5 text-center sm:px-10">
            <h1 id={titleId} className="title-section">
              Which game is this Plan for?
            </h1>
          </div>
          {games ? (
            <GameShelfPicker
              ariaLabel="Games"
              coverSize="lg"
              games={games}
              value={picked}
              onValueChange={setPicked}
              /* On a phone the shelf stands in the middle of its band. */
              className="mt-2 max-sm:my-auto"
            />
          ) : (
            <div
              role="alert"
              className="text-ink-2 copy-body mt-2 flex min-h-56 items-center justify-center px-6 sm:min-h-64"
            >
              Voydex couldn&apos;t load the games right now.
            </div>
          )}
        </PickCardStage>
      </div>

      <div className={pickCardFootClassName}>
        <p
          aria-live="polite"
          className="text-ink-2 copy-note mr-auto min-w-0 basis-full sm:basis-auto"
        >
          {game
            ? [game.name, game.regionName, game.platformNames.join(", ")]
                .filter(Boolean)
                .join(" · ")
            : "Pick a game to continue"}
        </p>
        <Button
          type="button"
          className={pickCardFootButtonClassName}
          variant="secondary"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className={pickCardFootButtonClassName}
          disabled={!game || !games}
          onClick={() => {
            if (game && games) router.push(getNewPlanPath(game, games));
          }}
        >
          Plan a team
          <AppIcon icon={appIcons.actions.continue} inline="end" />
        </Button>
      </div>
    </section>
  );
};

/*
 * New Plan: the game first, on New Play's card and cover shelf, since a
 * Plan means nothing without it. Plan a team opens the Team Planner on it;
 * the card stays until the Planner replaces it.
 */
export const NewPlanDialog = ({ onOpenChange, open }: NewPlanDialogProps) => {
  const catalogue = useGameCatalogue();
  const close = () => onOpenChange(false);

  return (
    <OverlayDialog
      bare
      label="New Plan"
      open={open}
      onOpenChange={onOpenChange}
      fullScreenOnPhone
      size="2xl"
    >
      {catalogue.status === "loading" ? (
        <div className="bg-surface mx-auto flex min-h-60 w-full max-w-220 items-center justify-center rounded-2xl max-sm:rounded-none">
          <Spinner
            aria-label="Loading games"
            className="text-progress size-7"
          />
        </div>
      ) : (
        <NewPlanCard
          games={catalogue.status === "ready" ? catalogue.data.games : null}
          onClose={close}
        />
      )}
    </OverlayDialog>
  );
};

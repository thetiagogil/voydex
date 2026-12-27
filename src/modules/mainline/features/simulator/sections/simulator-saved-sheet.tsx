"use client";

import type { SavedSimulatorSetup } from "@/modules/mainline/features/simulator/types";
import { OwnedActionsMenu } from "@/modules/mainline/shared/components/owned-actions-menu";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { Button } from "@/shared/components/ui/button";

const formatSides = ({ sides }: SavedSimulatorSetup) =>
  `${sides.yours.pokemon.length} against ${sides.theirs.pokemon.length}`;

/*
 * The setups you kept to run again, from every game, newest first, in a
 * sheet the head's button opens so they stay out of the battle's way.
 * Opening one takes the place of the setup on the page and closes the sheet.
 */
export const SimulatorSavedSheet = ({
  getGameName,
  onDelete,
  onOpen,
  onOpenChange,
  onRename,
  open,
  setups,
}: {
  getGameName: (versionGameSlug: string) => string;
  /* A message when this browser couldn't keep the change, else null. */
  onDelete: (setup: SavedSimulatorSetup) => string | null;
  onOpen: (setup: SavedSimulatorSetup) => void;
  onOpenChange: (open: boolean) => void;
  onRename: (setup: SavedSimulatorSetup, name: string) => string | null;
  open: boolean;
  setups: SavedSimulatorSetup[];
}) => (
  <OverlaySheet
    open={open}
    onOpenChange={onOpenChange}
    title="Saved setups"
    description="Kept in this browser"
  >
    {setups.length ? (
      <ul>
        {setups.map((setup) => (
          <li
            key={setup.id}
            className="border-line flex items-center gap-2 border-b py-3 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="min-w-0 flex-1">
              <h3 className="copy-strong text-ink wrap-anywhere">
                {setup.name}
              </h3>
              <p className="text-ink-2 copy-note">
                {getGameName(setup.versionGameSlug)}, {formatSides(setup)}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              aria-label={`Open ${setup.name}`}
              onClick={() => {
                onOpenChange(false);
                onOpen(setup);
              }}
            >
              Open
            </Button>
            <OwnedActionsMenu
              kind="Setup"
              name={setup.name}
              isWorking={false}
              groups={[
                [
                  {
                    onRename: async (name) => onRename(setup, name),
                    type: "rename",
                  },
                ],
                [
                  {
                    losses: "Both of its teams go with it.",
                    onDelete: async () => onDelete(setup),
                    type: "delete",
                  },
                ],
              ]}
            />
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-ink-2 copy-body">
        None yet. Save a setup to run it again later.
      </p>
    )}
  </OverlaySheet>
);

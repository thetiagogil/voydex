import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { RangeHeading } from "@/shared/components/range-heading";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

import { PokedexSpeciesGrid } from "../../components/pokedex-species-grid";
import { PokedexSpeciesItem } from "../../components/pokedex-species-item";
import {
  getPokedexEntryState,
  type PokedexProgressEntrySection as PokedexProgressEntrySectionModel,
} from "../../data/pokedex-progress-model";
import type { PokedexProgressState, PokedexUpdateMode } from "../../types";
import { FactRow } from "@/shared/components/fact-row";

/*
 * One range of 60: its count, Mark all and Unmark all for what the filters
 * show, then its cards. Unmark all waits behind a small More button, never
 * beside Mark all. On a phone (`bulkInMenu`) Mark all joins it there, so the
 * heading stays one line.
 */
export const PokedexProgressEntrySection = ({
  bulkInMenu = false,
  isSpeciesPending,
  onBulkStateChange,
  onSpeciesStateChange,
  section,
  stateBySpeciesId,
  tracksSeen,
  updateMode,
}: {
  bulkInMenu?: boolean;
  isSpeciesPending: (speciesId: number) => boolean;
  /* Marks the range's entries, named by its label for the toast. */
  onBulkStateChange: (
    speciesIds: number[],
    state: PokedexProgressState,
    rangeLabel: string,
  ) => void;
  onSpeciesStateChange: (
    speciesId: number,
    state: PokedexProgressState,
  ) => void;
  section: PokedexProgressEntrySectionModel;
  stateBySpeciesId: ReadonlyMap<number, PokedexProgressState>;
  /* Caught only counts what you caught and says nothing of seen. */
  tracksSeen: boolean;
  updateMode: PokedexUpdateMode;
}) => {
  const speciesIds = section.entries.map((entry) => entry.speciesId);
  const isPending = speciesIds.some(isSpeciesPending);
  const everyEntryIsMarked = section.entries.every(
    (entry) => getPokedexEntryState(entry, stateBySpeciesId) === updateMode,
  );
  const everyEntryIsMissing = section.entries.every(
    (entry) => getPokedexEntryState(entry, stateBySpeciesId) === "missing",
  );
  const caughtCount = section.entries.filter(
    (entry) => getPokedexEntryState(entry, stateBySpeciesId) === "caught",
  ).length;
  const headingId = `pokedex-entry-section-${section.id}`;
  const markAll = () =>
    onBulkStateChange(speciesIds, updateMode, section.label);

  const seenCount = section.entries.filter(
    (entry) => getPokedexEntryState(entry, stateBySpeciesId) === "seen",
  ).length;
  const entries = section.entries.map((entry) => (
    <PokedexSpeciesItem
      key={`${section.id}:${entry.pokedexNumber}:${entry.speciesId}`}
      entry={entry}
      isPending={isSpeciesPending(entry.speciesId)}
      mode={updateMode}
      onStateChange={(state) => onSpeciesStateChange(entry.speciesId, state)}
      state={getPokedexEntryState(entry, stateBySpeciesId)}
    />
  ));

  return (
    <section aria-labelledby={headingId} aria-busy={isPending}>
      <RangeHeading
        headingLevel={3}
        size={bulkInMenu ? "sm" : "md"}
        title={<span className="tabular-nums">{section.label}</span>}
        titleId={headingId}
        count={
          <FactRow
            facts={[
              `${caughtCount} caught`,
              tracksSeen ? `${seenCount} seen` : null,
            ]}
          />
        }
        actions={
          <>
            {bulkInMenu ? null : (
              <Button
                type="button"
                variant="quiet"
                aria-label={`Mark all ${updateMode}: every matching entry from ${section.label}`}
                disabled={everyEntryIsMarked}
                onClick={markAll}
              >
                Mark all {updateMode}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="quiet"
                    size={bulkInMenu ? "icon-xs" : "icon"}
                    aria-label={`More for ${section.label}`}
                  />
                }
              >
                <AppIcon icon={appIcons.actions.more} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-auto min-w-52">
                {bulkInMenu ? (
                  <DropdownMenuItem
                    disabled={everyEntryIsMarked}
                    onClick={markAll}
                  >
                    <AppIcon
                      icon={
                        updateMode === "caught"
                          ? appIcons.product.caught
                          : appIcons.product.seen
                      }
                    />
                    Mark all {updateMode}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  disabled={everyEntryIsMissing}
                  onClick={() =>
                    onBulkStateChange(speciesIds, "missing", section.label)
                  }
                >
                  <AppIcon icon={appIcons.actions.clear} />
                  Unmark all
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <PokedexSpeciesGrid className={bulkInMenu ? "mt-2" : "mt-4"}>
        {entries}
      </PokedexSpeciesGrid>
    </section>
  );
};

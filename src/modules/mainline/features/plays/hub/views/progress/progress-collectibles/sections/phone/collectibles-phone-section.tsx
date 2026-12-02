"use client";

import { useState } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { ChoiceChip } from "@/shared/components/choice-chip";
import { EmptyState } from "@/shared/components/empty-state";
import {
  PhoneChipRow,
  PhonePinnedBar,
} from "@/shared/components/phone-pinned-bar";
import { RangeHeading } from "@/shared/components/range-heading";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

import { CollectibleTickRow } from "../../components/collectible-tick-row";
import { CollectibleToken } from "../../components/collectible-token";
import type {
  MainlinePlayCollectibleEntry,
  MainlinePlayCollectibleGroup,
} from "../../types";
import {
  getCollectibleEntryState,
  getCollectibleGroupCounts,
  getCollectibleTileLabels,
  type CollectibleAreaLevel,
  type CollectibleAreaSummary,
} from "../../utils/collectibles-progress-model";

/*
 * Collectibles on a phone: one area at a time. First the areas as rows,
 * each with how much of it is found, then an area you tick, with Hide
 * collected and the way back pinned on top: tiles five across where a
 * number or a letter tells them apart, rows where each has a place or
 * something it needs. A collectible kept in one area opens straight on it.
 */
export const CollectiblesPhoneSection = ({
  areaLevel,
  areaSummaries,
  group,
  groups,
  isEntryPending,
  onAreaStateChange,
  onEntryToggle,
  onGroupChange,
  stateByEntryId,
}: {
  areaLevel: CollectibleAreaLevel;
  areaSummaries: CollectibleAreaSummary[];
  group: MainlinePlayCollectibleGroup;
  groups: MainlinePlayCollectibleGroup[];
  isEntryPending: (entryId: number) => boolean;
  onAreaStateChange: (
    label: string,
    entries: MainlinePlayCollectibleEntry[],
    isCollected: boolean,
  ) => void;
  onEntryToggle: (entry: MainlinePlayCollectibleEntry) => void;
  onGroupChange: (groupId: number) => void;
  stateByEntryId: ReadonlyMap<number, boolean>;
}) => {
  const [openAreaId, setOpenAreaId] = useState<string | null>(null);
  const [hidesCollected, setHidesCollected] = useState(false);
  const onlyArea = areaSummaries.length === 1 ? areaSummaries[0] : null;
  const openArea =
    onlyArea ??
    areaSummaries.find((summary) => summary.id === openAreaId) ??
    null;

  if (openArea) {
    const shownEntries = hidesCollected
      ? openArea.entries.filter(
          (entry) => !getCollectibleEntryState(entry, stateByEntryId),
        )
      : openArea.entries;
    const headingId = `${openArea.id}-phone-heading`;
    const tileLabels = getCollectibleTileLabels({
      areaLevel,
      entries: openArea.entries,
      groupEntries: group.entries,
    });

    return (
      <section
        aria-labelledby={headingId}
        className="grid min-w-0 grid-cols-1 gap-3"
      >
        <PhonePinnedBar label={`Show ${openArea.label}`}>
          <div className="flex min-w-0 items-center gap-2">
            {onlyArea ? null : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setOpenAreaId(null);
                  window.scrollTo({ top: 0 });
                }}
              >
                <AppIcon icon={appIcons.actions.back} inline="start" />
                Areas
              </Button>
            )}
            <ChoiceChip
              className="ml-auto"
              pressed={hidesCollected}
              onClick={() => setHidesCollected(!hidesCollected)}
            >
              Hide collected
            </ChoiceChip>
          </div>
        </PhonePinnedBar>

        <RangeHeading
          headingLevel={2}
          title={openArea.label}
          titleId={headingId}
          count={`${openArea.foundCount} of ${openArea.entries.length} found`}
          actions={
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="quiet"
                    size="icon"
                    aria-label={`More for ${openArea.label}`}
                  />
                }
              >
                <AppIcon icon={appIcons.actions.more} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-auto min-w-52">
                <DropdownMenuItem
                  disabled={openArea.isComplete}
                  onClick={() =>
                    onAreaStateChange(openArea.label, openArea.entries, true)
                  }
                >
                  <AppIcon icon={appIcons.status.active} />
                  Mark all found
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={openArea.foundCount === 0}
                  onClick={() =>
                    onAreaStateChange(openArea.label, openArea.entries, false)
                  }
                >
                  <AppIcon icon={appIcons.actions.clear} />
                  Unmark all
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />

        {shownEntries.length ? (
          tileLabels ? (
            /* Told apart by a number or a letter alone: tiles, five across. */
            <ul className="grid grid-cols-5 gap-2">
              {shownEntries.map((entry) => (
                <li key={entry.id} className="min-w-0">
                  <CollectibleToken
                    className="w-full"
                    entry={entry}
                    isFound={getCollectibleEntryState(entry, stateByEntryId)}
                    isPending={isEntryPending(entry.id)}
                    label={tileLabels.get(entry.id)}
                    onToggle={() => onEntryToggle(entry)}
                    place={null}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="grid gap-2">
              {shownEntries.map((entry) => (
                <li key={entry.id}>
                  <CollectibleTickRow
                    entry={entry}
                    isFound={getCollectibleEntryState(entry, stateByEntryId)}
                    isPending={isEntryPending(entry.id)}
                    onToggle={() => onEntryToggle(entry)}
                    place={
                      areaLevel === "place" ? null : entry.subLocationLabel
                    }
                  />
                </li>
              ))}
            </ul>
          )
        ) : (
          <EmptyState
            title={`Every ${group.name} here is found`}
            description={`${openArea.label} is complete.`}
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={() => setHidesCollected(false)}
              >
                Show collected
              </Button>
            }
          />
        )}
      </section>
    );
  }

  const counts = getCollectibleGroupCounts({ group, stateByEntryId });
  const completeAreaCount = areaSummaries.filter(
    (summary) => summary.isComplete,
  ).length;

  return (
    <section
      aria-labelledby="collectibles-phone-heading"
      className="grid min-w-0 grid-cols-1 gap-3"
    >
      <h2 id="collectibles-phone-heading" className="sr-only">
        {group.name}
      </h2>
      {groups.length > 1 ? (
        <PhoneChipRow label="Collectible">
          <SegmentedControl
            ariaLabel="Collectible"
            selectedTone="strong"
            className="shrink-0 flex-nowrap"
            onValueChange={(value) => onGroupChange(Number(value))}
            options={groups.map((candidate) => {
              const candidateCounts = getCollectibleGroupCounts({
                group: candidate,
                stateByEntryId,
              });

              return {
                count: `${candidateCounts.collectedCount}/${candidateCounts.totalCount}`,
                label: candidate.name,
                value: String(candidate.id),
              };
            })}
            value={String(group.id)}
          />
        </PhoneChipRow>
      ) : null}
      <div className="grid gap-1">
        <p className="text-ink-2 copy-note">
          <b className="text-ink font-extrabold tabular-nums">
            {counts.collectedCount} of {counts.totalCount}
          </b>{" "}
          {group.name} found ·{" "}
          <span className="tabular-nums">
            {completeAreaCount} of {areaSummaries.length}
          </span>{" "}
          areas complete
        </p>
        {group.reward ? (
          <p className="text-ink-2 copy-note">
            <b className="text-ink font-extrabold">Reward</b> · {group.reward}
          </p>
        ) : null}
      </div>
      <ul aria-label="Areas" className="grid gap-2">
        {areaSummaries.map((summary) => (
          <li key={summary.id}>
            <button
              type="button"
              onClick={() => {
                setOpenAreaId(summary.id);
                window.scrollTo({ top: 0 });
              }}
              className="tile-link focus-ring flex w-full min-w-0 items-center gap-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="copy-strong text-ink block truncate">
                  {summary.label}
                </span>
                <span className="text-ink-2 copy-meta block tabular-nums">
                  {summary.foundCount} of {summary.entries.length} found
                </span>
              </span>
              {summary.isComplete ? (
                <span className="bg-calm grid size-7 shrink-0 place-items-center rounded-full text-white">
                  <AppIcon
                    icon={appIcons.status.active}
                    size="sm"
                    className="stroke-3"
                  />
                  <span className="sr-only">Complete</span>
                </span>
              ) : null}
              <AppIcon
                icon={appIcons.actions.next}
                className="text-ink-3 shrink-0"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

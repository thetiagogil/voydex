"use client";

import { useState } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import { SelectControl } from "@/shared/components/fields/select-control";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

import { cn } from "@/shared/utils/cn";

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
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* A set this small shows every area on one page: no area to open first. */
const SMALL_SET_SIZE = 20;

type AreaProps = {
  area: CollectibleAreaSummary;
  areaLevel: CollectibleAreaLevel;
  group: MainlinePlayCollectibleGroup;
  hidesCollected: boolean;
  isEntryPending: (entryId: number) => boolean;
  onAreaStateChange: (
    label: string,
    entries: MainlinePlayCollectibleEntry[],
    isCollected: boolean,
  ) => void;
  onEntryToggle: (entry: MainlinePlayCollectibleEntry) => void;
  stateByEntryId: ReadonlyMap<number, boolean>;
};

/*
 * What you can do to an area, behind one More button: mark all of it found
 * or none, and, where the area fills the page, hide what's collected.
 */
const AreaMenu = ({
  area,
  hidesCollected,
  onAreaStateChange,
  onHidesCollectedChange,
  size,
  variant,
}: Pick<AreaProps, "area" | "onAreaStateChange"> & {
  hidesCollected?: boolean;
  /* Offers Hide collected (or Show collected, once hidden). */
  onHidesCollectedChange?: (hidesCollected: boolean) => void;
  size: "icon" | "icon-xs";
  variant: "quiet" | "secondary";
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          type="button"
          variant={variant}
          size={size}
          aria-label={`More for ${area.label}`}
        />
      }
    >
      <AppIcon icon={appIcons.actions.more} />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-auto min-w-52">
      {onHidesCollectedChange ? (
        <>
          <DropdownMenuItem
            onClick={() => onHidesCollectedChange(!hidesCollected)}
          >
            <AppIcon
              icon={
                hidesCollected ? appIcons.product.seen : appIcons.actions.hide
              }
            />
            {hidesCollected ? "Show collected" : "Hide collected"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
        </>
      ) : null}
      <DropdownMenuItem
        disabled={area.isComplete}
        onClick={() => onAreaStateChange(area.label, area.entries, true)}
      >
        <AppIcon icon={appIcons.status.active} />
        Mark all found
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={area.foundCount === 0}
        onClick={() => onAreaStateChange(area.label, area.entries, false)}
      >
        <AppIcon icon={appIcons.actions.clear} />
        Unmark all
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

/*
 * An area's name over how much of it is found. On a page of several areas
 * its More button sits at the line's end. A long name wraps under itself,
 * never under the button. While collected ones are hidden the line says so.
 */
const AreaHead = ({
  area,
  headingId,
  headingLevel,
  hidesCollected = false,
  onAreaStateChange,
}: Pick<AreaProps, "area"> & {
  headingId: string;
  headingLevel: 2 | 3;
  hidesCollected?: boolean;
  /* With it, the head carries the area's More button. */
  onAreaStateChange?: AreaProps["onAreaStateChange"];
}) => {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="grid min-w-0 flex-1 gap-0.5">
        <Heading
          id={headingId}
          className={cn(
            "text-ink",
            headingLevel === 2 ? "title-card" : "copy-strong",
          )}
        >
          {area.label}
        </Heading>
        <FactRow
          as="p"
          className="text-ink-2 copy-note tabular-nums"
          facts={[
            `${area.foundCount} of ${area.entries.length} found`,
            hidesCollected ? "collected hidden" : null,
          ]}
        />
      </div>
      {onAreaStateChange ? (
        <AreaMenu
          area={area}
          onAreaStateChange={onAreaStateChange}
          size="icon-xs"
          variant="quiet"
        />
      ) : null}
    </div>
  );
};

/* What Hide collected leaves of an area. */
const getShownEntries = ({
  area,
  hidesCollected,
  stateByEntryId,
}: Pick<AreaProps, "area" | "hidesCollected" | "stateByEntryId">) =>
  hidesCollected
    ? area.entries.filter(
        (entry) => !getCollectibleEntryState(entry, stateByEntryId),
      )
    : area.entries;

/*
 * An area's collectibles to tick: tiles five across where a number or a
 * letter tells them apart, rows where each has a place or something it
 * needs.
 */
const AreaEntries = ({
  area,
  areaLevel,
  group,
  hidesCollected,
  isEntryPending,
  onEntryToggle,
  stateByEntryId,
}: Omit<AreaProps, "onAreaStateChange">) => {
  const shownEntries = getShownEntries({
    area,
    hidesCollected,
    stateByEntryId,
  });
  const tileLabels = getCollectibleTileLabels({
    areaLevel,
    entries: area.entries,
    groupEntries: group.entries,
  });

  return tileLabels ? (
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
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {shownEntries.map((entry) => (
        <li key={entry.id}>
          <CollectibleTickRow
            entry={entry}
            isFound={getCollectibleEntryState(entry, stateByEntryId)}
            isPending={isEntryPending(entry.id)}
            onToggle={() => onEntryToggle(entry)}
            place={areaLevel === "place" ? null : entry.subLocationLabel}
          />
        </li>
      ))}
    </ul>
  );
};

/*
 * Collectibles on a phone. Its one row of controls sits on the band under
 * the views: which collectible and how much is found, or, inside an area,
 * the way back and one More button (Hide collected, Mark all found, Unmark
 * all). A big set shows one area at a time:
 * first the areas as rows, each with how much of it is found, then an area
 * you tick. A small set (twenty or fewer, such as eight stakes) shows every
 * area on one page, and one kept in a single area opens straight on it.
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
  const isSmallSet =
    areaSummaries.length > 1 && group.entries.length <= SMALL_SET_SIZE;
  const onlyArea = areaSummaries.length === 1 ? areaSummaries[0] : null;
  const openArea =
    onlyArea ??
    areaSummaries.find((summary) => summary.id === openAreaId) ??
    null;
  const areaProps = {
    areaLevel,
    group,
    hidesCollected,
    isEntryPending,
    onEntryToggle,
    stateByEntryId,
  };
  const allFound = (label: string) => (
    <EmptyState
      title={`Every ${group.name} here is found`}
      description={`${label} is complete.`}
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
  );

  if (openArea && !isSmallSet) {
    const headingId = `${openArea.id}-phone-heading`;
    const hasShown =
      getShownEntries({ area: openArea, hidesCollected, stateByEntryId })
        .length > 0;

    return (
      <section
        aria-labelledby={headingId}
        className="grid min-w-0 grid-cols-1 gap-3"
      >
        {/* The way back (or what this is) on the left, one More button on the right. */}
        <PhonePinnedBar joined label={`${openArea.label} actions`}>
          <div className="flex min-h-11 min-w-0 items-center gap-2">
            {onlyArea ? (
              <p className="copy-strong text-ink min-w-0 truncate">
                {group.name}
              </p>
            ) : (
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
            <span className="ml-auto flex shrink-0">
              <AreaMenu
                area={openArea}
                hidesCollected={hidesCollected}
                onAreaStateChange={onAreaStateChange}
                onHidesCollectedChange={setHidesCollected}
                size="icon"
                variant="secondary"
              />
            </span>
          </div>
        </PhonePinnedBar>

        <AreaHead
          area={openArea}
          headingId={headingId}
          headingLevel={2}
          hidesCollected={hidesCollected}
        />

        {hasShown ? (
          <AreaEntries area={openArea} {...areaProps} />
        ) : (
          allFound(openArea.label)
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
      {/*
       * One line on the band: which collectible (a picker where the game
       * has several), and how much of it is found, which opens its reward.
       */}
      <PhonePinnedBar joined label={`${group.name} found`}>
        <div className="flex min-h-11 min-w-0 items-center gap-2">
          {groups.length > 1 ? (
            <SelectControl
              ariaLabel="Collectible"
              className="w-auto max-w-full min-w-0 shrink"
              onValueChange={(value) => onGroupChange(Number(value))}
              options={groups.map((candidate) => {
                const candidateCounts = getCollectibleGroupCounts({
                  group: candidate,
                  stateByEntryId,
                });

                return {
                  description: `${candidateCounts.collectedCount} of ${candidateCounts.totalCount} found`,
                  label: candidate.name,
                  value: String(candidate.id),
                };
              })}
              placeholder={group.name}
              value={String(group.id)}
              variant="ghost"
            />
          ) : (
            <p className="copy-strong text-ink min-w-0 truncate">
              {group.name}
            </p>
          )}
          <p className="text-ink-2 copy-note ml-auto shrink-0 tabular-nums">
            {group.reward ? (
              <ExplanatoryTip
                align="end"
                triggerLabel={`${counts.collectedCount} of ${counts.totalCount} found, and what all ${group.name} earn`}
                content={
                  <TipNamed name="Reward" width="sm">
                    {group.reward}
                  </TipNamed>
                }
              >
                <b className="text-ink font-extrabold">
                  {counts.collectedCount}
                </b>{" "}
                of {counts.totalCount} found
              </ExplanatoryTip>
            ) : (
              <>
                <b className="text-ink font-extrabold">
                  {counts.collectedCount}
                </b>{" "}
                of {counts.totalCount} found
              </>
            )}
            {areaSummaries.length > 1 ? (
              <span className="sr-only">
                , {completeAreaCount} of {areaSummaries.length} areas complete
              </span>
            ) : null}
          </p>
        </div>
      </PhonePinnedBar>
      {isSmallSet ? (
        /* Few enough to see at once: nothing to hide, nothing to open. */
        <div className="grid min-w-0 gap-6">
          {areaSummaries.map((area) => {
            const headingId = `${area.id}-phone-heading`;

            return (
              <section
                key={area.id}
                aria-labelledby={headingId}
                className="grid min-w-0 gap-2"
              >
                <AreaHead
                  area={area}
                  headingId={headingId}
                  headingLevel={3}
                  onAreaStateChange={onAreaStateChange}
                />
                <AreaEntries area={area} {...areaProps} />
              </section>
            );
          })}
        </div>
      ) : (
        <ul aria-label="Areas" className="grid grid-cols-[minmax(0,1fr)] gap-2">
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
                  <span className="copy-strong text-ink block">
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
      )}
    </section>
  );
};

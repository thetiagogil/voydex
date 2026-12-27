import { useEffect, useRef, type ReactNode } from "react";

import { tourTarget } from "@/config/tour";
import { CornerBubble } from "@/shared/components/labels/corner-bubble";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { RangeHeading } from "@/shared/components/rows/range-heading";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import { CollectibleTickRow } from "../../components/collectible-tick-row";
import { CollectibleToken } from "../../components/collectible-token";
import type { MainlinePlayCollectibleEntry } from "../../types";
import {
  getCollectibleEntryState,
  getCollectibleTileLabels,
  type CollectibleArea,
  type CollectibleAreaLevel,
  type CollectibleAreaSummary,
} from "../../utils/collectibles-progress-model";
import {
  TipBody,
  TipCard,
  TipNamed,
  TipText,
} from "@/shared/components/tips/tip-parts";
import { FactRow } from "@/shared/components/surfaces/fact-row";

import { CollectibleAreaMenu } from "./collectible-area-menu";

export const getCollectibleAreaHeadingId = (areaId: string) =>
  `${areaId}-heading`;

/*
 * One area: its name and how much of it is found, what marks all of it, then
 * its collectibles. On a computer the two buttons reach what the filters
 * show (as Pokédex's ranges) and every collectible is a token in one grid.
 * On a phone the count sits under the name, both actions wait behind More,
 * and the collectibles are tiles five across where a number or a letter
 * tells them apart, rows where each has a place or something it needs.
 *
 * The checklist moves focus to the heading before a bulk change, which can
 * remove the whole area. When the area stays, focus then goes on to the
 * opposite button.
 */
export const CollectibleAreaSection = ({
  area,
  areaLevel,
  emptyState,
  fillsPage = false,
  groupEntries,
  hidesCollected = false,
  isEntryPending,
  onEntryToggle,
  onStateChange,
  phone,
  stateByEntryId,
  summary,
}: {
  /* What is shown of the area. */
  area: CollectibleArea;
  areaLevel: CollectibleAreaLevel;
  /* Stands in for the collectibles when none is left to show. */
  emptyState?: ReactNode;
  /* A phone shows this area alone, with its actions on the band. */
  fillsPage?: boolean;
  /* Every collectible of the set, which a tile's short label is read from. */
  groupEntries: MainlinePlayCollectibleEntry[];
  /* Says so beside the count. */
  hidesCollected?: boolean;
  isEntryPending: (entryId: number) => boolean;
  onEntryToggle: (entry: MainlinePlayCollectibleEntry) => void;
  onStateChange: (isCollected: boolean) => void;
  phone: boolean;
  stateByEntryId: ReadonlyMap<number, boolean>;
  /* The whole area, whatever the filters show. */
  summary: CollectibleAreaSummary;
}) => {
  const headingId = getCollectibleAreaHeadingId(area.id);
  const markButtonRef = useRef<HTMLButtonElement>(null);
  const unmarkButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterChangeRef = useRef<"mark" | "unmark" | null>(null);
  const isPending = area.entries.some((entry) => isEntryPending(entry.id));
  const shownFoundCount = area.entries.filter((entry) =>
    getCollectibleEntryState(entry, stateByEntryId),
  ).length;
  const canMarkShown = shownFoundCount < area.entries.length;
  const canUnmarkShown = shownFoundCount > 0;
  /* With filters on, the bulk actions say they reach only what's shown. */
  const scope = area.entries.length < summary.entries.length ? "shown" : "area";
  /* No deps: the change's own render is the first to show the opposite button. */
  useEffect(() => {
    const intent = focusAfterChangeRef.current;

    if (intent) {
      focusAfterChangeRef.current = null;
      (intent === "mark" ? markButtonRef : unmarkButtonRef).current?.focus({
        preventScroll: true,
      });
    }
  });

  const changeState = (isCollected: boolean) => {
    onStateChange(isCollected);
    focusAfterChangeRef.current = isCollected ? "unmark" : "mark";
  };

  const numbers = summary.entries.map((entry) => entry.sortOrder);
  const numberRange =
    numbers.length > 1
      ? `#${Math.min(...numbers)}–${Math.max(...numbers)}`
      : null;
  const foundCount = `${summary.foundCount} of ${summary.entries.length}`;

  const phoneMenu = fillsPage ? null : (
    <CollectibleAreaMenu
      area={summary}
      onStateChange={onStateChange}
      size="icon-xs"
      variant="quiet"
    />
  );
  const bulkButtons = (
    <>
      <Button
        type="button"
        variant="quiet"
        ref={markButtonRef}
        disabled={!canMarkShown}
        focusableWhenDisabled
        onClick={() => changeState(true)}
      >
        Mark {scope === "area" ? "all" : "shown"} found
        <span className="sr-only"> in {area.label}</span>
      </Button>
      <Button
        type="button"
        variant="quiet"
        ref={unmarkButtonRef}
        disabled={!canUnmarkShown}
        focusableWhenDisabled
        onClick={() => changeState(false)}
      >
        Unmark {scope === "area" ? "all" : "shown"}
        <span className="sr-only"> in {area.label}</span>
      </Button>
    </>
  );

  return (
    <section
      id={area.id}
      aria-labelledby={headingId}
      aria-busy={isPending}
      className={cn(
        "grid min-w-0 scroll-mt-[calc(100px-var(--play-dock-offset,0px))] grid-cols-1 md:gap-4",
        fillsPage ? "gap-3" : "gap-2",
      )}
    >
      <RangeHeading
        headingLevel={3}
        size={phone && !fillsPage ? "sm" : "md"}
        countBelow={phone}
        /* Focus lands here before a bulk change. */
        title={area.label}
        titleFocusable
        titleId={headingId}
        count={
          <FactRow
            facts={
              phone
                ? [
                    `${foundCount} found`,
                    hidesCollected ? "collected hidden" : null,
                  ]
                : [
                    foundCount,
                    numberRange && !summary.isComplete ? numberRange : null,
                  ]
            }
          />
        }
        actions={phone ? phoneMenu : bulkButtons}
      />

      {area.entries.length ? (
        <CollectibleAreaEntries
          area={area}
          areaLevel={areaLevel}
          groupEntries={groupEntries}
          isEntryPending={isEntryPending}
          onEntryToggle={onEntryToggle}
          phone={phone}
          stateByEntryId={stateByEntryId}
          summary={summary}
        />
      ) : (
        emptyState
      )}
    </section>
  );
};

/*
 * The area's collectibles to tick: one grid of tokens, or a phone's rows. On
 * a token, where it hides is in its name and a requirement wears an "i" that
 * opens it, so notes never break the grid. A row says both.
 */
const CollectibleAreaEntries = ({
  area,
  areaLevel,
  groupEntries,
  isEntryPending,
  onEntryToggle,
  phone,
  stateByEntryId,
  summary,
}: Pick<
  Parameters<typeof CollectibleAreaSection>[0],
  | "area"
  | "areaLevel"
  | "groupEntries"
  | "isEntryPending"
  | "onEntryToggle"
  | "phone"
  | "stateByEntryId"
  | "summary"
>) => {
  /* Read from the whole area, so hiding some never turns rows into tiles. */
  const tileLabels = phone
    ? getCollectibleTileLabels({
        areaLevel,
        entries: summary.entries,
        groupEntries,
      })
    : null;
  const getEntryProps = (entry: MainlinePlayCollectibleEntry) => ({
    entry,
    isFound: getCollectibleEntryState(entry, stateByEntryId),
    isPending: isEntryPending(entry.id),
    onToggle: () => onEntryToggle(entry),
    place: areaLevel === "place" ? null : entry.subLocationLabel || null,
  });

  if (phone && !tileLabels) {
    return (
      <ul
        className="grid grid-cols-[minmax(0,1fr)] gap-2"
        {...tourTarget("collectibles-entry")}
      >
        {area.entries.map((entry) => (
          <li key={entry.id}>
            <CollectibleTickRow {...getEntryProps(entry)} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul
      className="grid grid-cols-5 gap-2 md:grid-cols-[repeat(auto-fill,minmax(64px,1fr))] md:gap-x-3 md:gap-y-4 md:pb-3"
      {...tourTarget("collectibles-entry")}
    >
      {area.entries.map((entry) => {
        const entryProps = getEntryProps(entry);

        return (
          /* The token and its "i" lift together on hover. */
          <li
            key={entry.id}
            className="relative min-w-0 transition-transform duration-150 motion-safe:md:hover:-translate-y-0.5"
          >
            <CollectibleToken
              className="w-full"
              label={tileLabels?.get(entry.id)}
              {...entryProps}
            />
            {entry.description ? (
              <CornerBubble>
                <ExplanatoryTip
                  triggerVariant="raised"
                  triggerLabel={`What #${entry.sortOrder} needs`}
                  content={
                    entryProps.place ? (
                      <TipNamed name={entryProps.place} width="sm">
                        {entry.description}
                      </TipNamed>
                    ) : (
                      <TipCard width="sm">
                        <TipBody>
                          <TipText>{entry.description}</TipText>
                        </TipBody>
                      </TipCard>
                    )
                  }
                />
              </CornerBubble>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};

"use client";

import { useMemo, useState } from "react";

import { AddNoteDialog } from "@/modules/mainline/features/plays/hub/components/add-note-dialog";
import {
  PlayTimeline,
  PlayTimelineStart,
} from "@/modules/mainline/features/plays/hub/components/play-timeline";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayHistoryData } from "@/modules/mainline/features/plays/hub/types";
import { formatPlayDate } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import {
  FoldHead,
  FoldToggle,
  useFold,
} from "@/shared/components/surfaces/fold";
import { ListFilters } from "@/shared/components/rows/list-filters";
import { PageHeader } from "@/shared/components/page/page-header";
import { Button } from "@/shared/components/ui/button";
import { useLanding } from "@/shared/hooks/use-landing";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import {
  getPlayHistoryFilterOptions,
  getShownPlayHistoryEvents,
  groupPlayHistoryEventsByMonth,
  searchPlayHistoryEvents,
  type PlayHistoryFilter,
  type PlayHistorySort,
} from "./data/play-history-model";
import { PlayHistoryMonthItems } from "./sections/timeline/play-history-month";
import { PlayHistoryToolbar } from "./sections/timeline/play-history-toolbar";

const pluralizeMoments = (count: number) =>
  count === 1 ? "moment" : "moments";

const emptyFilterTitles: Record<PlayHistoryFilter, string> = {
  all: "Nothing recorded yet",
  note: "No notes yet",
  play: "No Play moments yet",
  story: "No Story moments yet",
  team: "No Team moments yet",
};

/*
 * A Play's History (v3 `history`): every moment it kept on one line, newest
 * first, months marking where they begin and where the Play began as the
 * line's origin. Filters split
 * it into Story, Team, Notes and Play; Team is what Team history used to be.
 * The search narrows every filter, so their counts follow it.
 */
export const MainlinePlayHistory = ({
  data,
  playId,
}: {
  data: MainlinePlayHistoryData;
  playId: string;
}) => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PlayHistoryFilter>("all");
  const [sort, setSort] = useState<PlayHistorySort>("newest");
  /* The search and filter bar folds under the title, opened from its row. */
  const fold = useFold({});
  const isPhone = useIsMobile();
  /* A moment card elsewhere opens History on its moment, marked. */
  useLanding();
  const clock = useViewerClock();
  const context = useMemo(
    () => toPlayMomentContext(data.context),
    [data.context],
  );
  const searchedEvents = useMemo(
    () => searchPlayHistoryEvents(data.events, query, context),
    [data.events, query, context],
  );
  const filterOptions = useMemo(
    () => getPlayHistoryFilterOptions(searchedEvents),
    [searchedEvents],
  );
  const months = useMemo(
    () =>
      groupPlayHistoryEventsByMonth(
        getShownPlayHistoryEvents(searchedEvents, { filter, sort }),
        clock,
      ),
    [searchedEvents, filter, sort, clock],
  );
  const isSearching = Boolean(query.trim());
  const resetList = () => {
    setQuery("");
    setFilter("all");
    setSort("newest");
  };
  const shownCount = months.reduce(
    (count, month) => count + month.entries.length,
    0,
  );
  const totalCount = data.events.length;
  const startedOnLabel = formatPlayDate(data.play.started_on, "");
  /* Where the Play began belongs to the whole story, not to one filter. */
  const start =
    filter === "all" && !isSearching ? (
      <PlayTimelineStart startedOn={data.play.started_on} />
    ) : null;

  const head = (
    <PageHeader
      headingLevel="h2"
      headingId="play-history-heading"
      title="History"
      className="pt-0 max-md:mt-3 sm:pt-0"
      description={
        totalCount ? (
          <>
            <b className="text-ink font-extrabold tabular-nums">{totalCount}</b>{" "}
            {pluralizeMoments(totalCount)}
            {startedOnLabel ? ` since ${startedOnLabel}` : null}
          </>
        ) : (
          "Nothing recorded yet"
        )
      }
      /* A phone adds a note from the red +, so the page has no button of its own. */
      action={isPhone ? undefined : <AddNoteDialog playId={playId} />}
    />
  );
  const filters = totalCount ? (
    <ListFilters
      fold={fold}
      label="Search and filter History"
      phone={isPhone}
      place="joined"
      results={{
        hasActiveFilters: isSearching || filter !== "all",
        isReordered: sort !== "newest",
        noun: "moments",
        nounOne: "moment",
        onReset: resetList,
        shownCount,
        totalCount,
      }}
      toolbar={
        <PlayHistoryToolbar
          filter={filter}
          filterOptions={filterOptions}
          onFilterChange={setFilter}
          onQueryChange={setQuery}
          onSortChange={setSort}
          phone={isPhone}
          query={query}
          sort={sort}
        />
      }
    />
  ) : null;

  return (
    <section
      aria-labelledby="play-history-heading"
      className="grid min-w-0 grid-cols-1"
    >
      {/* A phone pins the search on top, as a Play's other lists do. */}
      {isPhone ? filters : null}
      {isPhone ? (
        head
      ) : (
        <FoldHead
          toggle={
            totalCount ? (
              <FoldToggle
                controls={fold.panelId}
                open={fold.open}
                onOpenChange={fold.setOpen}
              />
            ) : null
          }
        >
          {head}
        </FoldHead>
      )}
      {isPhone ? null : filters}

      <div className="mt-5 grid min-w-0 gap-8">
        {months.length ? (
          <PlayTimeline label="Moments">
            {sort === "oldest" ? start : null}
            {months.map((month) => (
              <PlayHistoryMonthItems
                key={month.key}
                context={context}
                month={month}
              />
            ))}
            {sort === "newest" ? start : null}
          </PlayTimeline>
        ) : isSearching ? (
          <EmptyState
            title="No moments match"
            description="Try another word, or clear the search and filters."
            action={<ResetListButton onClick={resetList} />}
          />
        ) : totalCount ? (
          <EmptyState
            title={emptyFilterTitles[filter]}
            description="Moments of this kind show here once you record them."
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFilter("all")}
              >
                Show everything
              </Button>
            }
          />
        ) : (
          <>
            <EmptyState
              title="Nothing recorded yet"
              description="Milestones, team changes and notes you record are kept here, newest first."
              action={<AddNoteDialog playId={playId} />}
            />
            <PlayTimeline label="Moments">
              <PlayTimelineStart startedOn={data.play.started_on} />
            </PlayTimeline>
          </>
        )}
      </div>
    </section>
  );
};

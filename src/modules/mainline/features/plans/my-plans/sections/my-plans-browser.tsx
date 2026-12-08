"use client";

import { Link } from "@/shared/components/link";
import { useMemo, useState, type ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import {
  defaultMyPlansFilters,
  filterAndSortMyPlans,
  getMyPlanFollowers,
  getMyPlansGames,
  hasActiveMyPlansFilters,
  myPlansSortLabels,
  type MyPlan,
  type MyPlansFilters,
  type MyPlansSort,
} from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";
import { CardMenuSlot } from "@/modules/mainline/shared/components/card-menu-slot";
import { PlanActionsMenu } from "@/modules/mainline/features/plans/components/plan-actions-menu";
import {
  copyPlanLink,
  sendPlanLink,
} from "@/modules/mainline/features/plans/planner/client/send-plan-link";
import {
  getPlanSharePath,
  toSavedPlanShare,
} from "@/modules/mainline/features/plans/planner/utils/plan-share-code";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { TeamStrip } from "@/modules/mainline/shared/components/team-strip";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { formatPlayUpdatedDate } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { ResetListButton } from "@/shared/components/reset-list-button";
import { EmptyState } from "@/shared/components/empty-state";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { ListBand } from "@/shared/components/list-filters";
import { SearchControl } from "@/shared/components/search-control";
import { SelectControl } from "@/shared/components/select-control";
import {
  FilterSheetRow,
  FilterToolbar,
} from "@/shared/components/filter-toolbar";
import { Card } from "@/shared/components/ui/card";
import { PlayToken } from "@/modules/mainline/features/plays/shared/components/play-token";
import { cn } from "@/shared/utils/cn";

type MyPlansBrowserProps = {
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  plans: MyPlan[];
};

/* A Plan's cover: the version it is for, as a Play's row shows its game. */
const MyPlanCover = ({ plan, size }: { plan: MyPlan; size: "md" | "row" }) => (
  <PlayToken
    coverImageUrl={
      plan.gameSlug ? getGameCoverImageUrlBySlug(plan.gameSlug) : null
    }
    gameName={plan.gameName}
    size={size}
  />
);

/*
 * Where a Play's row has its progress ring: how many Plays follow the Plan,
 * a plain figure, since it counts and has no "out of". None is a quiet 0.
 */
const MyPlanFollowerCount = ({ count }: { count: number }) => (
  <p className="grid w-14 place-items-center text-center sm:w-18">
    <span
      aria-hidden
      className={cn(
        "title-card tabular-nums",
        count ? "text-ink" : "text-ink-3",
      )}
    >
      {count}
    </span>
    <span aria-hidden className="text-ink-2 copy-meta">
      {count === 1 ? "Play" : "Plays"}
    </span>
    <span className="sr-only">
      {getMyPlanFollowers({ linkedPlayCount: count }) ?? "No Play follows it"}
    </span>
  </p>
);

/*
 * One Plan, as a Play is on the Plays list: its version's cover, the
 * version over its name, who follows it, and its six Pokémon. On a phone the
 * six sit under the name. The row opens the Plan in the Team Planner (an archived
 * one stays shut and flat); its "⋯" at the end holds See Plays, Share,
 * Rename, Archive or Restore, and Delete.
 */
const MyPlanRow = ({ plan }: { plan: MyPlan }) => {
  const isPhone = useIsMobile();
  /* When it last changed, as a Play's row says it: "Dec 7". */
  const { timeZone } = useViewerClock();
  const updatedLabel = formatPlayUpdatedDate(plan.updatedAt, timeZone);
  const followers = getMyPlanFollowers(plan);
  const heading = (
    <div className="min-w-0">
      {/* The version it is for, as a Play's row names its game. */}
      <p className="text-ink-2 copy-label truncate">{plan.gameShortName}</p>
      <h2
        className={cn(
          "title-card descender-room mt-0.5 line-clamp-2 wrap-break-word",
          plan.isArchived && "text-ink-3",
        )}
      >
        {plan.name}
      </h2>
      <p className="text-ink-2 copy-meta mt-1">
        {/* A phone has no room for the figure, so it says it here. */}
        {followers ? (
          <span className="text-ink mr-3 inline-block md:hidden">
            {followers}
          </span>
        ) : null}
        {updatedLabel ? (
          <span className="inline-block">Updated {updatedLabel}</span>
        ) : null}
      </p>
    </div>
  );
  const team = (className: string) => (
    <TeamStrip
      members={plan.members}
      className={cn(className, plan.isArchived && "opacity-55")}
    />
  );
  const content = (
    <>
      {/* From 768px one row, as a Play's; the "⋯" keeps the end. */}
      <div className="grid grid-cols-[100px_minmax(0,1fr)_auto] items-center gap-6 pr-10 max-md:hidden xl:grid-cols-[100px_minmax(0,1fr)_auto_auto]">
        <MyPlanCover plan={plan} size="md" />
        {heading}
        {team("hidden grid-cols-[repeat(6,64px)] gap-2 xl:grid")}
        <MyPlanFollowerCount count={plan.linkedPlayCount} />
      </div>
      {/* A phone: the cover and the words, then the six across. */}
      <div className="flex flex-col gap-3 md:hidden">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 pr-10">
          <MyPlanCover plan={plan} size="row" />
          {heading}
        </div>
        {team("")}
      </div>
    </>
  );
  const bodyClassName = "block p-(--card-spacing)";

  return (
    <li className="min-w-0">
      {/* The menu sits inside the card, beside the link, so it lifts with it. */}
      <Card
        size="sm"
        variant={plan.isArchived ? "default" : "interactive"}
        className="relative p-0"
      >
        {/* An archived Plan doesn't open; restore it from its menu first. */}
        {plan.isArchived ? (
          <div className={bodyClassName}>{content}</div>
        ) : (
          <Link
            href={appRoutes.mainlinePlan(plan.id)}
            data-slot="card-open"
            className={cn(bodyClassName, "outline-none")}
          >
            {content}
          </Link>
        )}
        <CardMenuSlot at="top-on-phones">
          <PlanActionsMenu
            placement="card"
            plan={plan}
            onShare={() => sharePlan(plan, isPhone)}
          />
        </CardMenuSlot>
      </Card>
    </li>
  );
};

/*
 * Shares a Plan's link straight from its row: the phone's share sheet, or
 * the clipboard on a computer. The link carries its version and six Pokémon.
 */
const sharePlan = (plan: MyPlan, isPhone: boolean) => {
  const link = `${window.location.origin}${getPlanSharePath(
    toSavedPlanShare(
      plan.members.filter((member) => member.formSlug),
      {
        versionGameSlug: plan.gameSlug,
        versionGroupSlug: plan.versionGroupSlug,
      },
    ),
  )}`;

  return isPhone ? sendPlanLink(link) : copyPlanLink(link);
};

/* The Plans' rows, as Plans and its archived list show them. */
export const MyPlansGrid = ({ plans }: { plans: MyPlan[] }) => (
  <ul className="grid gap-3">
    {plans.map((plan) => (
      <MyPlanRow key={plan.id} plan={plan} />
    ))}
  </ul>
);

/*
 * Plans' list: the band with the page's head and the toolbar (what to
 * show, which game, the order), then the cards.
 */
export const MyPlansBrowser = ({ head, plans }: MyPlansBrowserProps) => {
  const [filters, setFilters] = useState<MyPlansFilters>(defaultMyPlansFilters);
  const shown = useMemo(
    () => filterAndSortMyPlans(plans, filters),
    [filters, plans],
  );
  const games = useMemo(() => getMyPlansGames(plans), [plans]);
  const update = (next: Partial<MyPlansFilters>) =>
    setFilters((current) => ({ ...current, ...next }));
  /* Back to every Plan in the default order. */
  const resetList = () => setFilters(defaultMyPlansFilters);
  const hasActiveFilters = hasActiveMyPlansFilters(filters);
  const isReordered = filters.sort !== defaultMyPlansFilters.sort;

  return (
    <>
      <ListBand
        hasActiveFilters={hasActiveFilters}
        head={head}
        label="Search and filter your Plans"
        results={{
          hasActiveFilters,
          isReordered,
          noun: "Plans",
          nounOne: "Plan",
          onReset: resetList,
          shownCount: shown.length,
          totalCount: plans.length,
        }}
        toolbar={(phone) => (
          <FilterToolbar
            ariaLabel="Filter your Plans"
            bare={phone}
            className={phone ? undefined : "mt-5"}
            activeCount={filters.game ? 1 : 0}
            resultLabel={`Show ${shown.length} ${shown.length === 1 ? "Plan" : "Plans"}`}
            search={
              <SearchControl
                id="my-plans-search"
                ariaLabel="Search your Plans"
                placeholder="Search your Plans"
                value={filters.query}
                onValueChange={(query) => update({ query })}
              />
            }
            controls={(placement) => {
              const sort = (
                <SelectControl
                  id={
                    placement === "line"
                      ? "my-plans-sort"
                      : "my-plans-sheet-sort"
                  }
                  ariaLabel="Sort Plans"
                  resetValue={defaultMyPlansFilters.sort}
                  variant="ghost"
                  prefix={placement === "line" ? "Sort" : undefined}
                  placeholder={myPlansSortLabels.updated}
                  value={filters.sort}
                  onValueChange={(sort) =>
                    update({ sort: sort as MyPlansSort })
                  }
                  options={(
                    Object.keys(myPlansSortLabels) as MyPlansSort[]
                  ).map((sort) => ({
                    label: myPlansSortLabels[sort],
                    value: sort,
                  }))}
                />
              );

              return placement === "line" ? (
                sort
              ) : (
                <FilterSheetRow htmlFor="my-plans-sheet-sort" label="Sort">
                  {sort}
                </FilterSheetRow>
              );
            }}
            filters={(placement) => {
              const game = (
                <SelectControl
                  id={
                    placement === "line"
                      ? "my-plans-game"
                      : "my-plans-sheet-game"
                  }
                  ariaLabel="Filter Plans by game"
                  resetValue={defaultMyPlansFilters.game}
                  variant="ghost"
                  placeholder="All games"
                  value={filters.game}
                  onValueChange={(game) => update({ game })}
                  options={[
                    {
                      icon: <AppIcon icon={appIcons.product.game} size="md" />,
                      label: "All games",
                      value: "",
                    },
                    ...games.map((game) => ({
                      ...game,
                      icon: (
                        <GameOptionCover
                          gameName={game.label}
                          gameSlug={game.value}
                        />
                      ),
                    })),
                  ]}
                  searchPlaceholder="Search games"
                />
              );

              return placement === "line" ? (
                game
              ) : (
                <FilterSheetRow htmlFor="my-plans-sheet-game" label="Game">
                  {game}
                </FilterSheetRow>
              );
            }}
          />
        )}
      />

      <section aria-label="Your Plans" className="flex flex-col gap-4">
        {shown.length ? (
          <MyPlansGrid plans={shown} />
        ) : (
          <EmptyState
            variant="bare"
            title="No Plans match."
            action={<ResetListButton onClick={resetList} />}
          />
        )}
      </section>
    </>
  );
};

"use client";

import { tourTarget } from "@/config/tour";
import { Link } from "@/shared/components/actions/link";
import { useMemo, useState, type ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import {
  defaultMyPlansFilters,
  filterAndSortMyPlans,
  getMyPlanPlays,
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
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { ListBand } from "@/shared/components/rows/list-filters";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import {
  FilterSheetRow,
  FilterToolbar,
} from "@/shared/components/rows/filter-toolbar";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

type MyPlansBrowserProps = {
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  plans: MyPlan[];
};

/*
 * One Plan to pick, team first: its six Pokémon are the card's picture,
 * three by two in square slots straight on the card, so a Plan never
 * reads as a Play. Under them its name on one line, then one last line: the
 * version it is for as a small tag, how many Plays use it and the "⋯" (See
 * Plays, Share, Rename, Archive or Restore, and Delete). The card opens
 * the Plan in the Team Planner (an archived one stays shut and flat).
 */
const MyPlanCard = ({ plan }: { plan: MyPlan }) => {
  const isPhone = useIsMobile();
  const plays = getMyPlanPlays(plan);
  const content = (
    <>
      <TeamStrip
        form="board"
        members={plan.members}
        className={plan.isArchived ? "opacity-55" : undefined}
      />
      {/*
        One line, cut when long. Two across on a phone that is about 14
        letters, so a card that narrow lets the name take a second line.
      */}
      <h2
        className={cn(
          "title-bar descender-room truncate @max-[14rem]/plan:mb-0 @max-[14rem]/plan:line-clamp-2 @max-[14rem]/plan:pb-0 @max-[14rem]/plan:wrap-break-word @max-[14rem]/plan:whitespace-normal",
          plan.isArchived && "text-ink-3",
        )}
      >
        {plan.name}
      </h2>
      {/*
        The card's last line: the game, how many Plays use it at the end
        and the "⋯" after it, the words 2px down on the centre of the "⋯",
        which keeps its corner. Three across on a tablet the count drops
        "Used by" to leave the game its name. Two across on a phone the
        three don't fit, so the count goes on a line of its own over the
        game's, which keeps the "⋯" beside it at every width.
      */}
      <div className="text-ink-2 copy-meta mt-auto flex min-h-9 min-w-0 flex-col-reverse justify-center gap-1 @[14rem]/plan:-mb-0.5 @[14rem]/plan:flex-row @[14rem]/plan:items-center @[14rem]/plan:justify-between @[14rem]/plan:gap-3 @[14rem]/plan:pr-10">
        <p className="flex min-w-0 items-center gap-1.5 pr-10 @[14rem]/plan:pr-0">
          {plan.gameSlug ? (
            <GameOptionCover
              gameName={plan.gameName}
              gameSlug={plan.gameSlug}
            />
          ) : null}
          <span className="truncate">{plan.gameShortName}</span>
        </p>
        {plays ? (
          <p className="shrink-0 whitespace-nowrap">
            {/* Still read out where a mid-width card only shows the count. */}
            <span className="@[14rem]/plan:sr-only @[17.5rem]/plan:not-sr-only">
              Used by{" "}
            </span>
            {plays}
          </p>
        ) : null}
      </div>
    </>
  );
  const bodyClassName = "flex h-full flex-col gap-3 p-(--card-spacing)";

  return (
    <li className="@container/plan min-w-0">
      {/* The menu sits inside the card, beside the link, so it lifts with it. */}
      <Card
        size="sm"
        variant={plan.isArchived ? "default" : "interactive"}
        className="relative h-full p-0"
      >
        {/* An archived Plan doesn't open; restore it from its menu first. */}
        {plan.isArchived ? (
          <div className={bodyClassName}>{content}</div>
        ) : (
          <Link
            href={appRoutes.mainlinePlan(plan.id)}
            data-slot="card-open"
            className={cn(bodyClassName, "rounded-[inherit] outline-none")}
          >
            {content}
          </Link>
        )}
        <CardMenuSlot at="foot">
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
 * Shares a Plan's link straight from its card: the phone's share sheet, or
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

/*
 * The Plans as cards to pick from, as the Planner and its archived list
 * show them: two across on a phone, three from 768px, four from 1280px.
 */
export const MyPlansGrid = ({ plans }: { plans: MyPlan[] }) => (
  <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-4">
    {plans.map((plan) => (
      <MyPlanCard key={plan.id} plan={plan} />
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

      <section
        aria-label="Your Plans"
        className="flex flex-col gap-4"
        {...tourTarget("plans-card")}
      >
        {shown.length ? (
          <MyPlansGrid plans={shown} />
        ) : (
          <EmptyState
            variant="no-match"
            title="No Plans match."
            action={<ResetListButton onClick={resetList} />}
          />
        )}
      </section>
    </>
  );
};

"use client";

import { Link } from "@/shared/components/link";
import { useState } from "react";

import type {
  MainlinePlayTeamPlanData,
  MainlinePlayTeamPlanMemberComparison,
} from "@/modules/mainline/features/plays/hub/types";
import { appRoutes } from "@/config/routes";
import { usePlayId } from "@/modules/mainline/features/plays/hub/client/use-play-id";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHeader } from "@/shared/components/page-header";
import { PhonePinnedBar } from "@/shared/components/phone-pinned-bar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { TeamPlanFollowingPill } from "./components/team-plan-pill";
import { TeamPlanCompareDialog } from "./sections/compare/team-plan-compare-dialog";
import { TeamPlanFollowMenu } from "./sections/head/team-plan-follow-menu";
import { TeamPlanSharedTip } from "./sections/head/team-plan-head";
import { TeamPlanOffPlanSection } from "./sections/off-plan/team-plan-off-plan-section";
import { TeamPlanTargetsSection } from "./sections/targets/team-plan-targets-section";

type MainlinePlayTeamPlanProps = {
  data: MainlinePlayTeamPlanData;
};

/*
 * Team Plan: how this Play compares with the Plan it follows. Nothing here is
 * loud; the targets are lively (stickers once found, silhouettes until then)
 * and each one's detail opens in the compare dialog. On a phone the Plan tab
 * names the page, so there is no title: one pinned row holds which Plan
 * (the picker, showing its name) and Edit, then the status line and the six
 * targets as the Roster's cards, in its grid.
 */
export const MainlinePlayTeamPlan = ({ data }: MainlinePlayTeamPlanProps) => {
  const plan = data.teamPlan;
  const playId = usePlayId();
  const isPhone = useIsMobile();
  const [selectedComparison, setSelectedComparison] =
    useState<MainlinePlayTeamPlanMemberComparison | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const empty = (
    <EmptyState
      headingLevel="h2"
      title="No Plan yet"
      description="A Plan is the team you're aiming for in this Play. Make one in the Team Planner and follow it here to see how close your team is."
      action={
        <>
          <Button
            render={
              <Link
                href={appRoutes.mainlinePlanNew(
                  data.versionGroupSlug ?? undefined,
                )}
              />
            }
            nativeButton={false}
          >
            Plan a team
          </Button>
          <Button
            variant="secondary"
            render={<Link href={appRoutes.mainlinePlayTeam(playId)} />}
            nativeButton={false}
          >
            Open your team
          </Button>
        </>
      }
    />
  );

  if (!plan) {
    if (isPhone) {
      return (
        <div className="grid min-w-0 gap-4">
          <PhonePinnedBar joined label="Plan">
            <div className="flex min-w-0">
              <TeamPlanFollowMenu
                picker
                currentPlanId={null}
                label="Follow a Plan"
                plans={data.followablePlans}
                playId={playId}
                versionGroupSlug={data.versionGroupSlug}
              />
            </div>
          </PhonePinnedBar>
          {empty}
        </div>
      );
    }

    return (
      <div className="grid gap-4">
        <PageHeader
          headingLevel="h2"
          title="Plan"
          description="The team you're aiming for"
          className="pt-0 sm:pt-0"
          action={
            <TeamPlanFollowMenu
              currentPlanId={null}
              label="Follow a Plan"
              plans={data.followablePlans}
              playId={playId}
              versionGroupSlug={data.versionGroupSlug}
            />
          }
        />
        {empty}
      </div>
    );
  }

  /*
   * One line, as Story's and Pokédex's: how this Play follows the Plan,
   * then how much of it is found. The card that repeated both as a pill
   * and a bar is gone.
   */
  const status = (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <TeamPlanFollowingPill state={plan.followingState} />
      <span>
        <b className="text-ink font-extrabold tabular-nums">
          {plan.foundCount} of {plan.targetCount}
        </b>{" "}
        targets found ·{" "}
        <span className="tabular-nums">{plan.exactMatchCount}</span> exact
      </span>
    </span>
  );
  const notes = plan.notes ? (
    <p className="text-ink-2 text-15 max-w-prose leading-relaxed whitespace-pre-line">
      {plan.notes}
    </p>
  ) : null;
  const targets = (
    <TeamPlanTargetsSection
      compact={isPhone}
      comparisons={plan.comparisons}
      mechanics={plan.mechanics}
      otherVersionExclusives={plan.otherVersionExclusives}
      onSelect={(comparison) => {
        setSelectedComparison(comparison);
        setIsCompareOpen(true);
      }}
    />
  );
  const rest = (
    <>
      {plan.offPlanMembers.some(
        (member) =>
          member.roster_state_slug === "active" ||
          member.roster_state_slug === "reserve",
      ) ? (
        <TeamPlanOffPlanSection
          compact={isPhone}
          members={plan.offPlanMembers}
        />
      ) : null}

      <TeamPlanCompareDialog
        comparison={selectedComparison}
        mechanics={plan.mechanics}
        open={isCompareOpen}
        onOpenChange={setIsCompareOpen}
        otherVersionName={
          selectedComparison
            ? (plan.otherVersionExclusives[selectedComparison.plannedFormId] ??
              null)
            : null
        }
      />
    </>
  );

  if (isPhone) {
    return (
      <div className="grid min-w-0 gap-4">
        {/* The switch names the view: the Plan's name is in the row below. */}
        <h2 className="sr-only">{plan.planName}</h2>
        <PhonePinnedBar joined label="Plan">
          <div className="flex min-w-0 items-center gap-2">
            <TeamPlanFollowMenu
              picker
              ariaLabel={`Plan: ${plan.planName}`}
              currentPlanId={plan.planId}
              label={plan.planName}
              plans={data.followablePlans}
              playId={playId}
              versionGroupSlug={data.versionGroupSlug}
            />
            {/* Outlined: leaving for the Planner is not this page's action. */}
            <Button
              variant="secondary"
              aria-label="Edit in Team Planner"
              render={<Link href={appRoutes.mainlinePlan(plan.planId)} />}
              nativeButton={false}
            >
              <AppIcon icon={appIcons.actions.edit} inline="start" />
              Edit
            </Button>
          </div>
        </PhonePinnedBar>
        <p className="text-ink-2 copy-body">{status}</p>
        {targets}
        {notes}
        {rest}
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-8 sm:gap-10">
      <div className="grid gap-4">
        <PageHeader
          headingLevel="h2"
          title={plan.planName}
          className="pt-0 sm:pt-0"
          description={status}
          action={
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <TeamPlanFollowMenu
                currentPlanId={plan.planId}
                plans={data.followablePlans}
                playId={playId}
                versionGroupSlug={data.versionGroupSlug}
              />
              <span className="inline-flex items-center gap-2">
                <Button
                  render={<Link href={appRoutes.mainlinePlan(plan.planId)} />}
                  nativeButton={false}
                >
                  <AppIcon icon={appIcons.actions.edit} inline="start" />
                  Edit in Team Planner
                </Button>
                <TeamPlanSharedTip linkedPlayCount={plan.linkedPlayCount} />
              </span>
            </div>
          }
        />
        {notes}
      </div>

      {targets}
      {rest}
    </div>
  );
};

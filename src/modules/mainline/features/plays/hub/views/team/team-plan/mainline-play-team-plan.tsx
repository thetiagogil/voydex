"use client";

import { Link } from "@/shared/components/actions/link";
import { useRef, useState } from "react";

import type {
  MainlinePlayTeamPlanData,
  MainlinePlayTeamPlanMemberComparison,
} from "@/modules/mainline/features/plays/hub/types";
import { appRoutes } from "@/config/routes";
import { useTeamMemberOpening } from "@/modules/mainline/features/plays/hub/components/team-member-opening";
import { useFocusWhenLost } from "@/modules/mainline/features/plays/hub/client/use-focus-when-lost";
import { usePlayId } from "@/modules/mainline/features/plays/hub/client/use-play-id";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { PageHeader } from "@/shared/components/page/page-header";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { TeamPlanCompareDialog } from "./sections/compare/team-plan-compare-dialog";
import { TeamPlanFollowMenu } from "./sections/head/team-plan-follow-menu";
import { TeamPlanProgress } from "./sections/head/team-plan-progress";
import { TeamPlanOffPlanSection } from "./sections/off-plan/team-plan-off-plan-section";
import { TeamPlanTargetsSection } from "./sections/targets/team-plan-targets-section";

type MainlinePlayTeamPlanProps = {
  data: MainlinePlayTeamPlanData;
};

/*
 * Team Plan: how this Play compares with the Plan it follows, kept to what
 * you need to follow it. The Plan's name, how much of it is done, then its
 * targets as the Plan's own cards, each with one line on where it stands
 * and its detail in the compare dialog. On a phone the Plan tab names the
 * page, so there is no title: one pinned row holds which Plan (the picker,
 * showing its name) and Edit, then the same line and the six targets in
 * the Roster's grid.
 */
export const MainlinePlayTeamPlan = ({ data }: MainlinePlayTeamPlanProps) => {
  const plan = data.teamPlan;
  const playId = usePlayId();
  const isPhone = useIsMobile();
  const [selectedComparison, setSelectedComparison] =
    useState<MainlinePlayTeamPlanMemberComparison | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  /*
   * Letting one go outside the Plan takes its card away, and the focus with
   * it: that goes on to the last card left, there or among the targets.
   */
  const view = useRef<HTMLDivElement>(null);
  const getLastCard = () =>
    [...(view.current?.querySelectorAll<HTMLElement>("li button") ?? [])].at(
      -1,
    );
  const teamMember = useTeamMemberOpening(playId, {
    getFocusWhenGone: getLastCard,
  });

  useFocusWhenLost(
    (plan?.offPlanMembers ?? [])
      .map((member) => `${member.play_pokemon_id}:${member.roster_state_slug}`)
      .join(" "),
    getLastCard,
  );

  /* A new Plan from here is for this Play's version. */
  const newPlanHref = appRoutes.mainlinePlanNew(
    data.versionGroupSlug ?? undefined,
    data.gameSlug ?? undefined,
  );

  const empty = (
    <EmptyState
      headingLevel="h2"
      title="No Plan yet"
      description="A Plan is the team you're aiming for in this Play. Make one in the Team Planner and follow it here to see how close your team is."
      action={
        <>
          <Button render={<Link href={newPlanHref} />} nativeButton={false}>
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
                newPlanHref={newPlanHref}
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
              newPlanHref={newPlanHref}
            />
          }
        />
        {empty}
      </div>
    );
  }

  /* One line under the Plan's name: how much of it is done. */
  const progress = (
    <TeamPlanProgress
      done={plan.doneCount}
      onItsWay={plan.onItsWayCount}
      total={plan.targetCount}
    />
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
          onOpen={teamMember.open}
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
      {teamMember.sheet}
    </>
  );

  if (isPhone) {
    return (
      <div ref={view} className="grid min-w-0 gap-4">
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
              newPlanHref={newPlanHref}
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
        {progress}
        {targets}
        {notes}
        {rest}
      </div>
    );
  }

  return (
    <div ref={view} className="grid min-w-0 gap-8 sm:gap-10">
      <div className="grid gap-4">
        <PageHeader
          headingLevel="h2"
          title={plan.planName}
          className="pt-0 sm:pt-0"
          action={
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <TeamPlanFollowMenu
                currentPlanId={plan.planId}
                plans={data.followablePlans}
                playId={playId}
                newPlanHref={newPlanHref}
              />
              {/* Outlined: leaving for the Planner is not this page's action. */}
              <Button
                variant="secondary"
                render={<Link href={appRoutes.mainlinePlan(plan.planId)} />}
                nativeButton={false}
              >
                <AppIcon icon={appIcons.actions.edit} inline="start" />
                Edit in Team Planner
              </Button>
            </div>
          }
        />
        {progress}
        {notes}
      </div>

      {targets}
      {rest}
    </div>
  );
};

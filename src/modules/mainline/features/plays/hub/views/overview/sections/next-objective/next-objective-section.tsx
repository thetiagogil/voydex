"use client";

import { Link } from "@/shared/components/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { preload } from "react-dom";

import { appRoutes } from "@/config/routes";
import { AddNoteDialog } from "@/modules/mainline/features/plays/hub/components/add-note-dialog";
import {
  PlayRecordButton,
  usePlayJustRecorded,
} from "@/modules/mainline/features/plays/hub/client/play-recording";
import {
  getNextObjectiveRecord,
  hasMilestoneDecision,
} from "@/modules/mainline/features/plays/hub/data/next-objective-record";
import { StampGrid } from "@/modules/mainline/features/plays/shared/components/stamp-grid";
import type { PlayStamp } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import {
  formatJourneyPosition,
  type JourneyPosition,
} from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { RecordMilestoneButton } from "@/modules/mainline/features/plays/shared/components/record-milestone-button";
import {
  getObjectiveHandoverAfterAnimation,
  getObjectiveHandoverStep,
  type ObjectiveHandover,
} from "@/modules/mainline/features/plays/hub/views/overview/data/next-objective-handover";
import {
  getOverviewMilestoneWhere,
  type OverviewMilestone,
} from "@/modules/mainline/features/plays/hub/views/overview/data/overview-milestones-mapper";
import {
  ObjectiveCard,
  ObjectiveEyebrow,
  ObjectiveWhere,
  objectiveTitleClassNames,
} from "@/modules/mainline/features/plays/shared/components/objective-card";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SectionHead } from "@/shared/components/section-head";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

type ShownObjective = {
  milestone: OverviewMilestone | null;
  position: JourneyPosition | null;
};

type NextObjectiveState = {
  afterAnimation: (animation: "slap" | "slide") => void;
  earnedCount: number;
  handover: ObjectiveHandover;
  isJustRecorded: boolean;
  shown: ShownObjective;
  shownId: number | null;
  stamps: PlayStamp[];
};

const NextObjectiveContext = createContext<NextObjectiveState | null>(null);

const useNextObjective = () => {
  const state = useContext(NextObjectiveContext);

  if (!state) {
    throw new Error("The next objective needs its provider.");
  }

  return state;
};

const titleId = "next-objective-title";

/*
 * The next objective and the game's stamp card share one hand-over:
 * recording a gym, trial or League objective slaps its stamp down on the
 * stamp card, the page's one badge moment, before the words hand over to the
 * next objective. The two sit in one card on the computer and apart on
 * phones (the team between them), so the hand-over is held here, round both.
 */
export const NextObjectiveProvider = ({
  children,
  nextMilestone: latestMilestone,
  nextMilestonePosition: latestPosition,
  stamps,
}: {
  children: ReactNode;
  nextMilestone: OverviewMilestone | null;
  nextMilestonePosition: JourneyPosition | null;
  /* The Play's stamps: recording one slaps it down on the stamp card. */
  stamps: PlayStamp[];
}) => {
  const justRecordedId = usePlayJustRecorded();
  const [shown, setShown] = useState<ShownObjective>({
    milestone: latestMilestone,
    position: latestPosition,
  });
  const [handover, setHandover] = useState<ObjectiveHandover>("idle");
  const latestId = latestMilestone?.milestone_id ?? null;
  const shownId = shown.milestone?.milestone_id ?? null;
  const isJustRecorded = justRecordedId !== null && justRecordedId === shownId;
  const savedStamp =
    stamps.find((stamp) => stamp.milestoneId === shownId) ?? null;
  const earnedCount = stamps.filter(
    (stamp) =>
      stamp.state === "earned" ||
      (isJustRecorded && stamp.milestoneId === shownId),
  ).length;

  /* The badge it will slap down, fetched ahead so the slap lands with it. */
  if (savedStamp?.badge?.imageUrl) {
    preload(savedStamp.badge.imageUrl, { as: "image" });
  }

  const applyStep = (step: ReturnType<typeof getObjectiveHandoverStep>) => {
    if (step?.handover) {
      setHandover(step.handover);
    }

    if (step?.showLatest) {
      setShown({ milestone: latestMilestone, position: latestPosition });
    }
  };

  applyStep(
    getObjectiveHandoverStep({
      handover,
      hasStamp: savedStamp !== null,
      isJustRecorded,
      isLatestShown: latestId === shownId,
      isShownCurrent: shown.milestone === latestMilestone,
    }),
  );

  return (
    <NextObjectiveContext.Provider
      value={{
        afterAnimation: (animation) =>
          applyStep(getObjectiveHandoverAfterAnimation(handover, animation)),
        earnedCount,
        handover,
        isJustRecorded,
        shown,
        shownId,
        stamps,
      }}
    >
      {children}
    </NextObjectiveContext.Provider>
  );
};

/*
 * The game's stamp card as a small badge case. Each stamp opens its
 * milestone in Story. `inset` sits in the objective's card (the computer);
 * `section` stands on its own under the team (phones), its stamps a 44px
 * tap each.
 */
export const OverviewStampCard = ({
  playId,
  variant,
}: {
  playId: string;
  variant: "inset" | "section";
}) => {
  const router = useRouter();
  const {
    afterAnimation,
    earnedCount,
    handover,
    isJustRecorded,
    shownId,
    stamps,
  } = useNextObjective();

  if (!stamps.length) {
    return null;
  }

  const count = `${earnedCount} of ${stamps.length}`;
  const grid = (className: string) => (
    <StampGrid
      compact
      className={className}
      earnedMilestoneId={isJustRecorded ? shownId : null}
      onSlapEnd={() => afterAnimation("slap")}
      onStampSelect={(milestoneId) =>
        router.push(
          appRoutes.mainlinePlayProgressStoryRecord(playId, milestoneId),
        )
      }
      label="Stamps"
      slapMilestoneId={handover === "stamping" ? shownId : null}
      smallMarks={variant === "inset"}
      stamps={stamps}
    />
  );

  if (variant === "section") {
    return (
      <section aria-labelledby="overview-stamps" className="grid gap-3">
        <SectionHead
          title={
            <>
              Stamp card{" "}
              <span className="text-ink-3 copy-label tabular-nums">
                {count}
              </span>
            </>
          }
          titleId="overview-stamps"
        />
        <Card size="sm">
          {/*
           * Six across, so each stamp is a whole tap down to 360px, and
           * room between the rows: a stamp's rim stands out past its tap.
           */}
          {grid("grid-cols-6 gap-x-1.5 gap-y-3")}
        </Card>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="overview-stamps"
      className="tile flex flex-col gap-1 p-0"
    >
      <p id="overview-stamps" className="text-ink-2 copy-label px-4 pt-3">
        Stamp card{" "}
        <span className="text-ink-3 font-semibold tabular-nums">{count}</span>
      </p>
      {/*
       * A badge case: small stamps in even rows, six across beside
       * the objective and nine where the card stacks from 640px, so a
       * game with seventeen stays as short as one with eight. Room all
       * round, so a lift, slap or focus ring is never cut.
       */}
      {grid(
        "grid-cols-6 gap-x-2 gap-y-3 px-4 pt-3 pb-4 sm:grid-cols-9 lg:grid-cols-6",
      )}
    </section>
  );
};

/*
 * The journey card, under the team: where the objective stands, its Baloo 2
 * title, where it happens, then the page's one main button, which records it
 * in place (a choice opens Story's record form right here), and "Add a
 * note". On the computer the stamp card sits in the same card, beside the
 * words from 1024px and under them below that; on phones it stands apart
 * (`OverviewStampCard`).
 */
export const NextObjectiveSection = ({
  decisionRecord,
  layout,
  playId,
}: {
  /* The page's main button when the next milestone is a choice: it records in place. */
  decisionRecord?: ReactNode;
  /*
   * `computer`: the stamp card in the same card. `phone`: Record and a
   * round Add a note share one line, and the stamp card stands apart.
   */
  layout: "computer" | "phone";
  playId: string;
}) => {
  const { afterAnimation, handover, shown } = useNextObjective();
  const nextMilestone = shown.milestone;
  /* Numbered within its journey, as Story numbers it. */
  const position = shown.position
    ? formatJourneyPosition(shown.position)
    : null;
  const where = nextMilestone ? getOverviewMilestoneWhere(nextMilestone) : null;

  return (
    <ObjectiveCard
      titleId={titleId}
      /* Two halves from 1024px: the objective, and the stamp card beside it. */
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-center"
      aside={
        layout === "computer" ? (
          <OverviewStampCard playId={playId} variant="inset" />
        ) : null
      }
      bodyClassName={cn(
        handover === "leaving" && "animate-objective-out",
        handover === "entering" && "animate-objective-in",
      )}
      bodyProps={{
        /* Mid hand-over nothing in it can be pressed, by pointer or keyboard. */
        inert: handover !== "idle",
        onAnimationEnd: (event) => {
          if (event.target !== event.currentTarget) {
            return;
          }

          afterAnimation("slide");
        },
      }}
      actions={
        <div
          className={cn(
            "contents",
            /* One line on phones: the main button takes the room left. */
            layout === "phone" && "flex items-center gap-3 *:first:flex-1",
          )}
        >
          {nextMilestone?.milestone_id != null ? (
            hasMilestoneDecision(nextMilestone) ? (
              (decisionRecord ?? (
                <RecordMilestoneButton
                  href={appRoutes.mainlinePlayProgressStoryRecord(
                    playId,
                    nextMilestone.milestone_id,
                  )}
                  label={`Record ${nextMilestone.milestone_name}`}
                />
              ))
            ) : (
              <PlayRecordButton
                milestoneId={nextMilestone.milestone_id}
                milestoneName={nextMilestone.milestone_name ?? "Milestone"}
                nextObjective={
                  getNextObjectiveRecord(nextMilestone, shown.position) ??
                  undefined
                }
              />
            )
          ) : (
            <Link
              href={appRoutes.mainlinePlayProgressStory(playId)}
              className={buttonVariants({ variant: "secondary" })}
            >
              <AppIcon icon={appIcons.milestones.story} />
              See the Story
            </Link>
          )}
          <AddNoteDialog iconOnly={layout === "phone"} playId={playId} />
        </div>
      }
    >
      <ObjectiveEyebrow
        icon={
          nextMilestone ? appIcons.milestones.story : appIcons.status.active
        }
      >
        {nextMilestone
          ? ["Next objective", position].filter(Boolean).join(" · ")
          : "Main story complete"}
      </ObjectiveEyebrow>
      <h2 id={titleId} className={objectiveTitleClassNames.lg}>
        {nextMilestone?.milestone_name ?? "Every milestone recorded"}
      </h2>
      {where ? (
        <ObjectiveWhere lines={layout === "phone" ? 1 : 2}>
          {where}
        </ObjectiveWhere>
      ) : null}
    </ObjectiveCard>
  );
};

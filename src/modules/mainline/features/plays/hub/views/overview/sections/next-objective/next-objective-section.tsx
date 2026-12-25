"use client";

import { tourTarget } from "@/config/tour";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { useRouter } from "next/navigation";
import {
  createContext,
  Suspense,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { preload } from "react-dom";

import { appRoutes } from "@/config/routes";
import { AddNoteDialog } from "@/modules/mainline/features/plays/hub/components/add-note-dialog";
import { StoryMilestoneSheet } from "@/modules/mainline/features/plays/hub/components/story-milestone-sheet";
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
  formatChapterProgress,
  type ChapterProgress,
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
import type { OverviewPartnerChoice } from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  ObjectiveCard,
  ObjectiveEyebrow,
  ObjectiveWhere,
  objectiveTitleClassNames,
} from "@/modules/mainline/features/plays/shared/components/objective-card";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SectionHead } from "@/shared/components/page/section-head";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import { PartnerPicks } from "./partner-picks";

type ShownObjective = {
  chapter: ChapterProgress | null;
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
  nextMilestoneChapter: latestChapter,
  nextMilestonePosition: latestPosition,
  stamps,
}: {
  children: ReactNode;
  nextMilestone: OverviewMilestone | null;
  /* Its chapter and how far through it, as Story heads it. */
  nextMilestoneChapter: ChapterProgress | null;
  /* Its place in its journey, for the toast once recorded. */
  nextMilestonePosition: JourneyPosition | null;
  /* The Play's stamps: recording one slaps it down on the stamp card. */
  stamps: PlayStamp[];
}) => {
  const justRecordedId = usePlayJustRecorded();
  const [shown, setShown] = useState<ShownObjective>({
    chapter: latestChapter,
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
      setShown({
        chapter: latestChapter,
        milestone: latestMilestone,
        position: latestPosition,
      });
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
 * milestone: below 1024px in Story's own sheet over this page, so closing
 * it leaves you on Overview, and from 1024px on Story's page, where the
 * milestone shows beside the route. `inset` sits in the objective's card
 * (tablets and the computer); `section` stands on its own under the team
 * (phones). Either way a stamp is a 44px place drawn a little inside it, so
 * neighbours' rims never touch.
 */
export const OverviewStampCard = ({
  playId,
  variant,
}: {
  playId: string;
  variant: "inset" | "section";
}) => {
  const router = useRouter();
  const opensSheet = useBottomSheetLayout();
  /* The stamp whose sheet is open, kept while the sheet closes. */
  const [sheetMilestoneId, setSheetMilestoneId] = useState<number | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const openedBy = useRef<HTMLElement | null>(null);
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
      className={className}
      earnedMilestoneId={isJustRecorded ? shownId : null}
      onSlapEnd={() => afterAnimation("slap")}
      onStampSelect={(milestoneId, stamp) => {
        if (!opensSheet) {
          router.push(
            appRoutes.mainlinePlayProgressStoryRecord(playId, milestoneId),
          );
          return;
        }

        openedBy.current = stamp;
        setSheetMilestoneId(milestoneId);
        setIsSheetOpen(true);
      }}
      label="Stamps"
      slapMilestoneId={handover === "stamping" ? shownId : null}
      stamps={stamps}
    />
  );

  /* Story's sheet joins the page only once a stamp asks for it. */
  const sheet =
    sheetMilestoneId !== null ? (
      <Suspense fallback={null}>
        <StoryMilestoneSheet
          milestoneId={sheetMilestoneId}
          onOpenChange={setIsSheetOpen}
          open={isSheetOpen}
          playId={playId}
          returnTo={() => openedBy.current}
        />
      </Suspense>
    ) : null;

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
        <Card size="sm" {...tourTarget("play-stamps")}>
          {/*
           * Six across, each stamp a whole tap, and room between the rows.
           * The row takes 6px of the card's room each side, so six 44px
           * taps fit a 320px phone.
           */}
          {grid("-mx-1.5 grid-cols-6 gap-x-1.5 gap-y-3")}
        </Card>
        {sheet}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="overview-stamps"
      className="tile flex flex-col gap-1 p-0"
      {...tourTarget("play-stamps")}
    >
      <p id="overview-stamps" className="text-ink-2 copy-label px-4 pt-3">
        Stamp card{" "}
        <span className="text-ink-3 font-semibold tabular-nums">{count}</span>
      </p>
      {/*
       * A badge case: stamps in even rows, six across beside the
       * objective and nine where the card stacks from 640px, so a game
       * with seventeen stays as short as one with eight. Room all round,
       * so a lift, slap or focus ring is never cut.
       */}
      {grid(
        "grid-cols-6 gap-x-2 gap-y-3 px-4 pt-3 pb-4 sm:grid-cols-9 lg:grid-cols-6",
      )}
      {sheet}
    </section>
  );
};

/*
 * The journey card, under the team: where the objective stands (its chapter
 * and how far through it, as Story heads it), its Baloo 2 title, where it
 * happens in two lines at most, then the page's one main button, which
 * records it in place (a choice opens Story's record form right here), and
 * "Add a note". On phones the button says "Record": the title above names
 * the milestone. On the computer the stamp card sits in the same card, beside the
 * words from 1024px and under them below that; on phones it stands apart
 * (`OverviewStampCard`).
 * While the partner is still to choose, that is the objective: the card
 * offers the partners to tap where its buttons would be (`PartnerPicks`).
 */
export const NextObjectiveSection = ({
  decisionRecord,
  layout,
  partnerChoice = null,
  playId,
}: {
  /* The page's main button when the next milestone is a choice: it records in place. */
  decisionRecord?: ReactNode;
  /*
   * `computer`: the stamp card in the same card. `phone`: Record and a
   * round Add a note share one line, and the stamp card stands apart.
   */
  layout: "computer" | "phone";
  /* The partner still to choose, when that is the next objective. */
  partnerChoice?: OverviewPartnerChoice | null;
  playId: string;
}) => {
  const { afterAnimation, handover, shown } = useNextObjective();
  const nextMilestone = shown.milestone;
  const choosesPartner =
    partnerChoice !== null &&
    partnerChoice.milestoneId === nextMilestone?.milestone_id;
  /* Where it stands, in the words of Story's chapter heading. */
  const chapter = shown.chapter ? formatChapterProgress(shown.chapter) : null;
  const where = nextMilestone ? getOverviewMilestoneWhere(nextMilestone) : null;

  return (
    <ObjectiveCard
      {...tourTarget("play-objective")}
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
        choosesPartner ? undefined : (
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
                    phoneLabel="Record"
                  />
                ))
              ) : (
                <PlayRecordButton
                  milestoneId={nextMilestone.milestone_id}
                  milestoneName={nextMilestone.milestone_name ?? "Milestone"}
                  /* The title names it right above the button. */
                  phoneLabel="Record"
                  nextObjective={
                    getNextObjectiveRecord(nextMilestone, shown.position) ??
                    undefined
                  }
                />
              )
            ) : (
              <ButtonLink
                href={appRoutes.mainlinePlayProgressStory(playId)}
                variant="secondary"
              >
                <AppIcon icon={appIcons.milestones.story} />
                See the Story
              </ButtonLink>
            )}
            <AddNoteDialog iconOnly={layout === "phone"} playId={playId} />
          </div>
        )
      }
    >
      <ObjectiveEyebrow
        icon={
          nextMilestone ? appIcons.milestones.story : appIcons.status.active
        }
      >
        {/* The card says it is next: the line names only the chapter. */}
        {nextMilestone ? (chapter ?? "Next objective") : "Main story complete"}
      </ObjectiveEyebrow>
      <h2 id={titleId} className={objectiveTitleClassNames.lg}>
        {nextMilestone?.milestone_name ?? "Every milestone recorded"}
      </h2>
      {where ? <ObjectiveWhere>{where}</ObjectiveWhere> : null}
      {choosesPartner ? (
        <PartnerPicks options={partnerChoice.options} playId={playId} />
      ) : null}
    </ObjectiveCard>
  );
};

"use client";

import { Suspense, useMemo, useState } from "react";

import { tourTarget } from "@/config/tour";
import type { PokedexMode } from "@/config/play-tracking";
import { playPageReads } from "@/modules/mainline/features/plays/hub/client/play-page-reads";
import {
  usePlayJustRecorded,
  useRecordNextObjective,
} from "@/modules/mainline/features/plays/hub/client/play-recording";
import { AddNoteDialog } from "@/modules/mainline/features/plays/hub/components/add-note-dialog";
import { useAddPokemonOpening } from "@/modules/mainline/features/plays/hub/components/add-pokemon-opening";
import { MilestoneDecisionRecordSheet } from "@/modules/mainline/features/plays/hub/components/milestone-decision-record-button";
import {
  getNextObjectiveRecord,
  hasMilestoneDecision,
} from "@/modules/mainline/features/plays/hub/data/next-objective-record";
import {
  findStoryMilestone,
  buildStoryProgressModel,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-progress-model";
import { PokedexMarkSheet } from "@/modules/mainline/features/plays/hub/views/progress/progress-pokedex/sections/mark-sheet/pokedex-mark-sheet";
import { formatChapterProgress } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { useLocalPageRead } from "@/platform/local-db/local-db-context";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { MenuOptionContent } from "@/shared/components/overlays/menu-option-content";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

type PlayAddMenuProps = {
  playId: string;
  pokedexMode: PokedexMode;
  storyTracked: boolean;
};

/* What opens once the menu has closed, so only one overlay is ever open. */
type NextStep = "add" | "decision" | "mark" | "note";

type StepControl = { onOpenChange: (open: boolean) => void; open: boolean };

const recordIcon = <AppIcon icon={appIcons.milestones.story} size="lg" />;

/* The Play's Overview data: its next objective, read once the Play opens. */
const useOverviewRead = (playId: string) => {
  const read = playPageReads(playId).overview;

  return useLocalPageRead(read.key, read.read);
};

/*
 * Record the next objective, as Overview's main button records it: one tap,
 * the toast with Undo, and not twice while that one saves. A choice (Choose
 * Starter) opens Story's record form instead, over the page. Nothing to
 * record, no row.
 */
const RecordNextObjectiveItem = ({
  onDecision,
  playId,
}: {
  onDecision: (milestoneId: number) => void;
  playId: string;
}) => {
  const data = useOverviewRead(playId);
  const justRecordedId = usePlayJustRecorded();
  const { isPending, recordNext } = useRecordNextObjective();
  const next = data?.nextMilestone ?? null;
  const chapter = data?.nextMilestoneChapter ?? null;
  const objective = getNextObjectiveRecord(
    next,
    data?.nextMilestonePosition ?? null,
  );

  if (!next || !objective) {
    return null;
  }

  const content = (
    <MenuOptionContent
      description={
        chapter ? formatChapterProgress(chapter) : "Your next objective"
      }
      leading={recordIcon}
      title={`Record ${objective.name}`}
    />
  );

  if (hasMilestoneDecision(next)) {
    return (
      <DropdownMenuItem onClick={() => onDecision(objective.id)}>
        {content}
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuItem
      disabled={isPending || justRecordedId === objective.id}
      onClick={() => recordNext(objective)}
    >
      {content}
    </DropdownMenuItem>
  );
};

/*
 * Story's record form for the next objective when it is a choice, from the
 * Play's Story, which the Play keeps ready: Overview's own read leaves a
 * partner still to choose to its card.
 */
const NextDecisionSheet = ({
  control,
  milestoneId,
  playId,
}: {
  control: StepControl;
  milestoneId: number;
  playId: string;
}) => {
  const { key, read } = playPageReads(playId).story;
  const story = useLocalPageRead(key, read)?.story;
  const milestone = useMemo(
    () =>
      story
        ? findStoryMilestone(buildStoryProgressModel(story), milestoneId)
        : null,
    [milestoneId, story],
  );

  return milestone ? (
    <MilestoneDecisionRecordSheet
      {...control}
      milestone={milestone}
      playId={playId}
    />
  ) : null;
};

/*
 * The red + in the middle of a Play's bottom bar: a plain red circle, the
 * page's main action, so it is the one thing on the bar that lifts. It opens
 * the four things you do while playing, one sheet, and each does its work
 * right where you are: Record records the next objective with Undo, and
 * Add a Pokémon, Mark caught or seen and Add a note open their own sheet
 * once the menu has closed, so only one is ever open.
 */
export const PlayAddMenu = ({
  playId,
  pokedexMode,
  storyTracked,
}: PlayAddMenuProps) => {
  const [nextStep, setNextStep] = useState<NextStep | null>(null);
  const [openStep, setOpenStep] = useState<NextStep | null>(null);
  /* The choice to record: Story's form joins the page only once it is asked for. */
  const [decisionId, setDecisionId] = useState<number | null>(null);
  const adding = useAddPokemonOpening();
  const stepControl = (step: NextStep): StepControl => ({
    onOpenChange: (open) => setOpenStep(open ? step : null),
    open: openStep === step,
  });

  return (
    <div className="grid place-items-center">
      <DropdownMenu
        onOpenChangeComplete={(open) => {
          if (open || !nextStep) return;

          setNextStep(null);

          if (nextStep === "add") {
            adding.open(playId);
          } else {
            setOpenStep(nextStep);
          }
        }}
      >
        <DropdownMenuTrigger
          render={
            <Button
              size="icon-lg"
              aria-label="Add to this Play"
              {...tourTarget("play-record")}
            />
          }
        >
          <AppIcon icon={appIcons.actions.create} size="xl" strokeWidth={2.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="center"
          sideOffset={10}
          className="w-[min(20rem,calc(100vw-2rem))]"
        >
          <DropdownMenuGroup>
            {storyTracked ? (
              <Suspense
                fallback={
                  <DropdownMenuItem disabled>
                    <MenuOptionContent
                      description="Your next objective"
                      leading={recordIcon}
                      title="Record the next objective"
                    />
                  </DropdownMenuItem>
                }
              >
                <RecordNextObjectiveItem
                  onDecision={(milestoneId) => {
                    setDecisionId(milestoneId);
                    setNextStep("decision");
                  }}
                  playId={playId}
                />
              </Suspense>
            ) : null}
            <DropdownMenuItem
              disabled={adding.isOpening}
              onClick={() => setNextStep("add")}
            >
              <MenuOptionContent
                description="A catch, a gift or a trade"
                leading={
                  <AppIcon icon={appIcons.product.teamAdded} size="lg" />
                }
                title="Add a Pokémon"
              />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setNextStep("mark")}>
              <MenuOptionContent
                description="Tick it in this Play's Pokédex"
                leading={<AppIcon icon={appIcons.product.caught} size="lg" />}
                title="Mark caught or seen"
              />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setNextStep("note")}>
              <MenuOptionContent
                description="It joins History, dated today"
                leading={<AppIcon icon={appIcons.actions.edit} size="lg" />}
                title="Add a note"
              />
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddNoteDialog control={stepControl("note")} playId={playId} />
      <PokedexMarkSheet
        {...stepControl("mark")}
        playId={playId}
        tracksSeen={pokedexMode === "caught_and_seen"}
      />
      {adding.sheet}
      {decisionId === null ? null : (
        <Suspense fallback={null}>
          <NextDecisionSheet
            control={stepControl("decision")}
            milestoneId={decisionId}
            playId={playId}
          />
        </Suspense>
      )}
    </div>
  );
};

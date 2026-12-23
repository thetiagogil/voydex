"use client";

import type { ComponentProps } from "react";

import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { isMotionReduced } from "@/shared/utils/motion";

import {
  useBattleReplay,
  type BattleReplayControls,
  type ReplayPick,
} from "../../client/use-battle-replay";
import type { StoryFight } from "../../data/story-battle-reading";
import {
  getChanceWords,
  getReplayEnding,
} from "../../data/story-battle-replay";
import { StoryBattleStage } from "./story-battle-stage";

/* Everyone, or one of yours against one of theirs. */
const ReplayChoice = ({
  onPick,
  pick,
}: {
  onPick: (pick: ReplayPick) => void;
  pick: ReplayPick;
}) => (
  <SegmentedControl
    ariaLabel="Which battle to watch"
    variant="segment"
    size="sm"
    fullWidth
    options={[
      { label: "Whole battle", value: "whole" },
      { label: "One on one", value: "duel" },
    ]}
    value={pick ? "duel" : "whole"}
    onValueChange={(value) =>
      onPick(value === "duel" ? { their: 0, your: 0 } : null)
    }
  />
);

const getNames = (
  { fight, pick }: BattleReplayControls,
  opponentName: string,
) => ({
  their:
    pick && fight ? fight.theirs[pick.their].side.pokemon.label : opponentName,
  your: pick && fight ? fight.yours[pick.your].side.pokemon.label : "You",
});

export const getReplayMeta = (
  battle: BattleReplayControls,
  opponentName: string,
) =>
  battle.replay
    ? getChanceWords(battle.replay.chance, getNames(battle, opponentName).your)
    : null;

/* The battle on show, in the dialog or the sheet that holds it. */
export const BattleReplayBody = ({
  battle,
  opponentName,
}: {
  battle: BattleReplayControls;
  opponentName: string;
}) => {
  const {
    changePick,
    fight,
    hasFailed,
    index,
    isAtEnd,
    isPlaying,
    lastIndex,
    pick,
    replay,
  } = battle;
  const names = getNames(battle, opponentName);

  if (!fight) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {fight.yours.length > 1 || fight.theirs.length > 1 ? (
        <ReplayChoice pick={pick} onPick={changePick} />
      ) : null}
      {replay ? (
        <>
          <StoryBattleStage
            ending={
              isAtEnd
                ? getReplayEnding(replay.score, replay.steps[lastIndex], {
                    theirCount: replay.fighters.theirs.length,
                    theirName: names.their,
                    yourCount: replay.fighters.yours.length,
                    yourName: names.your,
                  })
                : null
            }
            fight={fight}
            index={index}
            isPlaying={isPlaying}
            onPick={changePick}
            pick={pick}
            replay={replay}
            turnWord={fight.game.ruleSet === "legends-za" ? "Move" : "Turn"}
          />
          <p className="text-ink-3 copy-meta text-center">
            One typical battle. Yours can go differently.
          </p>
        </>
      ) : hasFailed ? (
        <p role="alert" className="text-ink-2 copy-note">
          The battle didn&apos;t load. Close this and try again.
        </p>
      ) : (
        <div className="grid min-h-64 place-items-center">
          <Spinner className="size-6" />
        </div>
      )}
    </div>
  );
};

/* Back, play or pause, next and skip, for the foot of what holds the battle. */
export const BattleReplayActions = ({
  battle: { goTo, index, isAtEnd, isPlaying, lastIndex, pause, play, replay },
}: {
  battle: BattleReplayControls;
}) =>
  replay ? (
    <div className="flex w-full items-center gap-2">
      <p className="text-ink-3 copy-label mr-auto tabular-nums">
        {index + 1} of {lastIndex + 1}
      </p>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Previous step"
        disabled={index === 0}
        onClick={() => goTo(index - 1)}
      >
        <AppIcon icon={appIcons.actions.previous} />
      </Button>
      {isAtEnd ? (
        <Button
          variant="secondary"
          size="icon"
          aria-label="Watch again"
          onClick={play}
        >
          <AppIcon icon={appIcons.actions.retry} />
        </Button>
      ) : !isMotionReduced() ? (
        <Button
          variant="secondary"
          size="icon"
          aria-label={isPlaying ? "Pause" : "Play"}
          onClick={isPlaying ? pause : play}
        >
          <AppIcon
            icon={isPlaying ? appIcons.actions.pause : appIcons.actions.play}
          />
        </Button>
      ) : null}
      <Button
        variant="secondary"
        size="icon"
        aria-label="Next step"
        disabled={isAtEnd}
        onClick={() => goTo(index + 1)}
      >
        <AppIcon icon={appIcons.actions.next} />
      </Button>
      <Button
        variant="secondary"
        aria-label="Skip to the end"
        disabled={isAtEnd}
        onClick={() => goTo(lastIndex)}
      >
        <AppIcon icon={appIcons.actions.skipToEnd} data-icon="inline-start" />
        Skip
      </Button>
    </div>
  ) : null;

/* The button that opens it. */
export const WatchBattleButton = (props: ComponentProps<typeof Button>) => (
  <Button variant="secondary" {...props}>
    <AppIcon icon={appIcons.product.battle} data-icon="inline-start" />
    Watch the battle
  </Button>
);

/*
 * Watch the battle: one typical fight of the many behind the win chance, a
 * step at a time, with your whole team or one on one. Beside Story's route
 * its button opens it in a dialog over the battle's report; in a sheet the
 * same battle takes the sheet itself (`StoryDetail`).
 */
export const StoryBattleReplay = ({
  className,
  fight,
  opponentName,
}: {
  className?: string;
  fight: StoryFight;
  opponentName: string;
}) => {
  const battle = useBattleReplay(fight);

  return (
    <OverlayDialog
      open={battle.isOpen}
      onOpenChange={battle.changeOpen}
      size="lg"
      trigger={<WatchBattleButton className={className} />}
      title={`Against ${opponentName}`}
      meta={getReplayMeta(battle, opponentName)}
      footer={battle.replay ? <BattleReplayActions battle={battle} /> : null}
    >
      <BattleReplayBody battle={battle} opponentName={opponentName} />
    </OverlayDialog>
  );
};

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
import { StoryBattleField, StoryBattleFlow } from "./story-battle-stage";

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

/* Legends: Z-A battles in real time, so its steps count moves, not turns. */
const getTurnWord = ({ game }: StoryFight) =>
  game.ruleSet === "legends-za" ? "Move" : "Turn";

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

/*
 * What stays put over the battle's flow: which battle it is, and both sides
 * as they stand. The full history has the room to itself.
 */
export const BattleReplaySides = ({
  battle,
}: {
  battle: BattleReplayControls;
}) => {
  const { changePick, fight, pick, replay } = battle;

  if (!fight) {
    return null;
  }

  return (
    <div className="grid gap-3">
      {fight.yours.length > 1 || fight.theirs.length > 1 ? (
        <ReplayChoice pick={pick} onPick={changePick} />
      ) : null}
      {replay ? (
        <StoryBattleField battle={battle} fight={fight} replay={replay} />
      ) : null}
    </div>
  );
};

/* The battle's flow, all that scrolls in the dialog or the sheet that holds it. */
export const BattleReplayBody = ({
  battle,
  opponentName,
  showsChance = false,
}: {
  battle: BattleReplayControls;
  opponentName: string;
  /* Before it starts, says the win chance too, where no title does. */
  showsChance?: boolean;
}) => {
  const { fight, hasFailed, index, isAtEnd, lastIndex, pane, replay } = battle;
  const names = getNames(battle, opponentName);

  if (!fight) {
    return null;
  }

  if (hasFailed) {
    return (
      <p role="alert" className="text-ink-2 copy-note">
        The battle didn&apos;t load. Close this and try again.
      </p>
    );
  }

  if (!replay) {
    return (
      <div className="grid min-h-64 place-items-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  if (index === 0 && pane === "battle") {
    return (
      <div className="mx-auto grid max-w-72 gap-1 text-center text-balance">
        {showsChance ? (
          <p className="text-ink copy-strong">
            {getReplayMeta(battle, opponentName)}
          </p>
        ) : null}
        <p className="text-ink-2 copy-body">
          Each battle has its own luck, like in the game. Watch it again and it
          can go differently.
        </p>
      </div>
    );
  }

  return (
    <StoryBattleFlow
      /* The history opens at the step you were on. */
      key={pane}
      battle={battle}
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
      replay={replay}
      turnWord={getTurnWord(fight)}
    />
  );
};

/*
 * For the foot of what holds the battle: the button that starts it, then
 * back, play or pause, next and skip. The turn it is on opens the full
 * history, whose foot is only the way back.
 */
export const BattleReplayActions = ({
  battle: {
    fight,
    goTo,
    index,
    isAtEnd,
    isPlaying,
    lastIndex,
    pane,
    pause,
    play,
    replay,
    showBattle,
    showHistory,
    watchAgain,
  },
}: {
  battle: BattleReplayControls;
}) => {
  if (!replay || !fight) {
    return null;
  }

  if (index === 0) {
    const isStill = isMotionReduced();

    return (
      <div className="flex w-full items-center gap-2">
        <Button
          className="flex-1"
          /* Where the page keeps still, you step through it. */
          onClick={isStill ? () => goTo(1) : play}
        >
          <AppIcon icon={appIcons.actions.play} data-icon="inline-start" />
          Start the battle
        </Button>
        <Button variant="secondary" onClick={() => goTo(lastIndex)}>
          <AppIcon icon={appIcons.actions.skipToEnd} data-icon="inline-start" />
          Skip to the end
        </Button>
      </div>
    );
  }

  if (pane === "history") {
    return (
      <Button variant="secondary" className="mr-auto" onClick={showBattle}>
        <AppIcon icon={appIcons.actions.back} data-icon="inline-start" />
        Back to the battle
      </Button>
    );
  }

  const turn = `${getTurnWord(fight)} ${replay.steps[index].turn} of ${replay.steps[lastIndex].turn}`;

  return (
    <div className="flex w-full items-center gap-2">
      <Button
        variant="secondary"
        className="mr-auto tabular-nums"
        aria-label={`${turn}, see the full history`}
        onClick={showHistory}
      >
        <AppIcon icon={appIcons.product.details} data-icon="inline-start" />
        {turn}
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Previous step"
        onClick={() => goTo(index - 1)}
      >
        <AppIcon icon={appIcons.actions.previous} />
      </Button>
      {isAtEnd ? (
        <Button
          variant="secondary"
          size="icon"
          aria-label="Watch again"
          onClick={watchAgain}
        >
          <AppIcon icon={appIcons.actions.retry} />
        </Button>
      ) : !isMotionReduced() ? (
        <Button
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
        size="icon"
        aria-label="Skip to the end"
        disabled={isAtEnd}
        onClick={() => goTo(lastIndex)}
      >
        <AppIcon icon={appIcons.actions.skipToEnd} />
      </Button>
    </div>
  );
};

/* The button that opens it. */
export const WatchBattleButton = (props: ComponentProps<typeof Button>) => (
  <Button variant="secondary" {...props}>
    <AppIcon icon={appIcons.product.battle} data-icon="inline-start" />
    Watch the battle
  </Button>
);

/*
 * Watch the battle: the estimate plays it with new luck each time, a step
 * at a time, with your whole team or one on one. Beside Story's route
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
      /* As tall whatever is on show, so it doesn't jump as the battle goes. */
      className="h-[min(85dvh,46rem)]"
      trigger={<WatchBattleButton className={className} />}
      title={`Against ${opponentName}`}
      meta={getReplayMeta(battle, opponentName)}
      toolbar={
        battle.pane === "battle" ? <BattleReplaySides battle={battle} /> : null
      }
      footer={battle.replay ? <BattleReplayActions battle={battle} /> : null}
    >
      <BattleReplayBody battle={battle} opponentName={opponentName} />
    </OverlayDialog>
  );
};

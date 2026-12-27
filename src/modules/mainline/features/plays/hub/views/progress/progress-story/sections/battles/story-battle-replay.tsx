"use client";

import { useEffect, useId, type ComponentProps } from "react";

import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { isMotionReduced } from "@/shared/utils/motion";

import {
  useBattleReplay,
  type BattleReplayControls,
  type ReplayButton,
  type ReplayPick,
} from "../../client/use-battle-replay";
import type { StoryFight } from "../../data/story-battle-reading";
import {
  getChanceWords,
  getReplayEnding,
  getReplayNames,
} from "../../data/story-battle-replay";
import {
  StoryBattleField,
  StoryBattleFlow,
  StoryBattleStatus,
} from "./story-battle-stage";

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
) =>
  getReplayNames(
    pick && fight
      ? {
          their: fight.theirs[pick.their].side,
          your: fight.yours[pick.your].side,
        }
      : null,
    opponentName,
  );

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

  /* One on one each side already goes by its Pokémon's name. */
  const loneOf = (side: "theirs" | "yours") =>
    battle.pick ? null : replay.fighters[side][0].side.pokemon.label;
  const ending = isAtEnd
    ? getReplayEnding(replay.score, replay.steps[lastIndex], {
        their: {
          count: replay.fighters.theirs.length,
          name: names.their,
          pokemon: loneOf("theirs"),
        },
        your: {
          count: replay.fighters.yours.length,
          name: names.your,
          pokemon: loneOf("yours"),
        },
      })
    : null;

  return (
    <>
      <StoryBattleStatus battle={battle} ending={ending} replay={replay} />
      {index === 0 && pane === "battle" ? (
        <div className="grid gap-1 text-center text-balance">
          {showsChance ? (
            <p className="text-ink copy-strong">
              {getReplayMeta(battle, opponentName)}
            </p>
          ) : null}
          <p className="text-ink-2 copy-body">
            Each battle has its own luck, like in the game. Watch it again and
            it can go differently.
          </p>
        </div>
      ) : (
        <StoryBattleFlow
          /* The history opens at the step you were on. */
          key={pane}
          battle={battle}
          ending={ending}
          replay={replay}
          turnWord={getTurnWord(fight)}
        />
      )}
    </>
  );
};

/*
 * For the foot of what holds the battle: the button that starts it, then
 * back, play or pause, next and skip. The turn it is on opens the full
 * history, whose foot is only the way back. A press that takes its own
 * button away hands the keyboard to the one that follows from it, so the
 * next press is never on a button that only took its place.
 */
export const BattleReplayActions = ({
  battle: {
    fight,
    goTo,
    handOn,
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
    takeHandOn,
    watchAgain,
  },
}: {
  battle: BattleReplayControls;
}) => {
  const id = useId();

  useEffect(() => {
    const button = takeHandOn();

    if (button) {
      document.getElementById(`${id}-${button}`)?.focus();
    }
  });

  if (!replay || !fight) {
    return null;
  }

  const press = (button: ReplayButton | null, act: () => void) => {
    handOn(button);
    act();
  };
  const isStill = isMotionReduced();

  if (index === 0) {
    return (
      <div key="start" className="flex w-full items-center gap-2">
        <Button
          id={`${id}-start`}
          className="flex-1"
          /* Where the page keeps still, you step through it. */
          onClick={() =>
            isStill
              ? /* A battle of one step ends on it, where only "Watch again" is left. */
                press(lastIndex === 1 ? "main" : "next", () => goTo(1))
              : press("main", play)
          }
        >
          <AppIcon icon={appIcons.actions.play} data-icon="inline-start" />
          Start the battle
        </Button>
        <Button
          variant="secondary"
          onClick={() => press("main", () => goTo(lastIndex))}
        >
          <AppIcon icon={appIcons.actions.skipToEnd} data-icon="inline-start" />
          Skip to the end
        </Button>
      </div>
    );
  }

  if (pane === "history") {
    return (
      <Button
        id={`${id}-back`}
        variant="secondary"
        className="mr-auto"
        onClick={() => press("turn", showBattle)}
      >
        <AppIcon icon={appIcons.actions.back} data-icon="inline-start" />
        Back to the battle
      </Button>
    );
  }

  const turn = `${getTurnWord(fight)} ${replay.steps[index].turn} of ${replay.steps[lastIndex].turn}`;

  return (
    <div key="steps" className="flex w-full items-center gap-2">
      <Button
        id={`${id}-turn`}
        variant="secondary"
        className="mr-auto tabular-nums"
        aria-label={`${turn}, see the full history`}
        onClick={() => press("back", showHistory)}
      >
        <AppIcon icon={appIcons.product.details} data-icon="inline-start" />
        {turn}
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Previous step"
        onClick={() =>
          press(index === 1 ? "start" : null, () => goTo(index - 1))
        }
      >
        <AppIcon icon={appIcons.actions.previous} />
      </Button>
      {isAtEnd ? (
        <Button
          id={`${id}-main`}
          variant="secondary"
          size="icon"
          aria-label="Watch again"
          onClick={() => press("start", watchAgain)}
        >
          <AppIcon icon={appIcons.actions.retry} />
        </Button>
      ) : !isStill ? (
        <Button
          id={`${id}-main`}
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
        id={`${id}-next`}
        aria-label="Next step"
        disabled={isAtEnd}
        /* At the end it switches off, so the keyboard moves to "Watch again". */
        onClick={() =>
          press(index + 1 === lastIndex ? "main" : null, () => goTo(index + 1))
        }
      >
        <AppIcon icon={appIcons.actions.next} />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Skip to the end"
        disabled={isAtEnd}
        onClick={() => press("main", () => goTo(lastIndex))}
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
  title = `Against ${opponentName}`,
}: {
  className?: string;
  fight: StoryFight;
  opponentName: string;
  title?: string;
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
      title={title}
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

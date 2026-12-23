"use client";

import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import type { StatusSlug } from "@/modules/reference/features/battle-estimate/domain/move-effects";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/shared/components/labels/status-badge";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Button } from "@/shared/components/ui/button";
import { Meter } from "@/shared/components/ui/meter";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";
import { isMotionReduced } from "@/shared/utils/motion";

import {
  useBattleReplay,
  type BattleReplayView,
  type ReplayPick,
} from "../../client/use-battle-replay";
import type { StoryFight, StoryFighter } from "../../data/story-battle-reading";
import {
  getChanceWords,
  getReplayEnding,
  type ReplayFighter,
} from "../../data/story-battle-replay";

const statusBadges: Record<
  StatusSlug,
  { label: string; tone: StatusBadgeTone }
> = {
  brn: { label: "Burned", tone: "danger" },
  frz: { label: "Frozen", tone: "calm" },
  par: { label: "Paralyzed", tone: "warn" },
  psn: { label: "Poisoned", tone: "danger" },
  slp: { label: "Asleep", tone: "neutral" },
  tox: { label: "Poisoned", tone: "danger" },
};

/* Green above half, amber to a fifth, then red, as the games' HP bars are. */
const getHpFill = (hp: number) =>
  hp > 0.5 ? "var(--ok)" : hp > 0.2 ? "var(--warn)" : "var(--danger)";

/* One side of the battle: who is out, what it has left and who is still to come. */
const ReplayCorner = ({
  count,
  faces,
  fighter,
  label,
  state,
}: {
  /* How many Pokémon its side brought. */
  count: number;
  /* Which way its picture looks: at the other side. */
  faces: "left" | "right";
  fighter: StoryFighter;
  label: string;
  state: ReplayFighter;
}) => {
  const { pokemon } = fighter.side;
  /* A Pokémon still standing never shows 0%. */
  const percent = state.hp > 0 ? Math.max(1, Math.round(state.hp * 100)) : 0;

  return (
    <section
      aria-label={label}
      className="grid min-w-0 content-start justify-items-center gap-2 text-center"
    >
      <PokemonPortrait
        alt=""
        name={pokemon.label}
        imageUrl={fighter.imageUrl}
        type={pokemon.types[0]}
        loading="eager"
        className={cn(
          "w-24 transition-opacity sm:w-36",
          percent === 0 && "opacity-40",
        )}
        imageClassName={
          faces === "right" && fighter.imageUrl ? "-scale-x-100" : undefined
        }
      />
      <div className="w-full min-w-0">
        <p className="text-ink copy-strong truncate">{pokemon.label}</p>
        {/* As tall with a status as without one, so nothing below moves. */}
        <div className="flex h-6 items-center justify-center gap-2">
          <p className="text-ink-3 copy-label tabular-nums">
            Lv. {pokemon.level}
          </p>
          {state.status ? (
            <StatusBadge tone={statusBadges[state.status].tone}>
              {statusBadges[state.status].label}
            </StatusBadge>
          ) : null}
        </div>
      </div>
      <div className="grid w-full gap-1">
        <Meter
          aria-label={`${pokemon.label}'s HP`}
          fill={getHpFill(state.hp)}
          glides
          value={percent}
          valueText={`${percent}%`}
        />
        <div
          className={cn(
            "text-ink-2 copy-label flex tabular-nums",
            count > 1 ? "justify-between" : "justify-center",
          )}
        >
          <p>{percent}% HP</p>
          {count > 1 ? (
            <p>
              {state.left} of {count} left
            </p>
          ) : null}
        </div>
      </div>
      <PokemonTypeList
        types={pokemon.types.map((slug) => ({
          name: slug[0].toUpperCase() + slug.slice(1),
          slug,
        }))}
        badgeSize="sm"
        className="flex-wrap justify-center"
      />
    </section>
  );
};

const toOptions = (fighters: StoryFighter[]) =>
  fighters.map(({ side }, index) => ({
    description: `Lv. ${side.pokemon.level}`,
    label: side.pokemon.label,
    value: String(index),
  }));

/* Everyone, or one of yours against one of theirs. */
const ReplayChoice = ({
  fight,
  onPick,
  pick,
}: {
  fight: StoryFight;
  onPick: (pick: ReplayPick) => void;
  pick: ReplayPick;
}) => (
  <div className="grid gap-3">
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
    {pick ? (
      <div className="grid grid-cols-2 justify-items-center gap-4 sm:gap-8">
        <SelectControl
          ariaLabel="Your Pokémon"
          placeholder="Yours"
          size="sm"
          options={toOptions(fight.yours)}
          value={String(pick.your)}
          onValueChange={(value) => onPick({ ...pick, your: Number(value) })}
        />
        <SelectControl
          ariaLabel="Their Pokémon"
          placeholder="Theirs"
          size="sm"
          options={toOptions(fight.theirs)}
          value={String(pick.their)}
          onValueChange={(value) => onPick({ ...pick, their: Number(value) })}
        />
      </div>
    ) : null}
  </div>
);

/* The step on show: both sides, then what just happened. */
const ReplayStage = ({
  ending,
  index,
  isPlaying,
  replay,
  turnWord,
}: {
  /* How it ended, at the last step. */
  ending: string | null;
  index: number;
  isPlaying: boolean;
  replay: BattleReplayView;
  turnWord: string;
}) => {
  const { fighters, steps } = replay;
  const step = steps[index];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        <ReplayCorner
          count={fighters.yours.length}
          faces="right"
          fighter={fighters.yours[step.your.index]}
          label="Your side"
          state={step.your}
        />
        <ReplayCorner
          count={fighters.theirs.length}
          faces="left"
          fighter={fighters.theirs[step.their.index]}
          label="Their side"
          state={step.their}
        />
      </div>
      {/* Read out as you step; while it plays by itself it would never stop talking. */}
      <div aria-live={isPlaying ? "off" : "polite"} className="tile min-h-32">
        <p className="text-ink-3 copy-label tabular-nums">
          {step.turn ? `${turnWord} ${step.turn}` : "The start"}
        </p>
        {step.lines.map((line, lineIndex) => (
          <p key={lineIndex} className="text-ink copy-body">
            {line}
          </p>
        ))}
        {ending ? <p className="text-ink copy-strong mt-1">{ending}</p> : null}
      </div>
    </>
  );
};

/*
 * Watch the battle: one typical fight of the many behind the win chance, a
 * step at a time, with your whole team or one on one. Its button opens it
 * over the battle's report.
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
  const {
    changeOpen,
    changePick,
    goTo,
    hasFailed,
    index,
    isAtEnd,
    isOpen,
    isPlaying,
    lastIndex,
    pause,
    pick,
    play,
    replay,
  } = useBattleReplay(fight);
  const yourName = pick ? fight.yours[pick.your].side.pokemon.label : "You";
  const theirName = pick
    ? fight.theirs[pick.their].side.pokemon.label
    : opponentName;
  const hasChoice = fight.yours.length > 1 || fight.theirs.length > 1;
  /* Where the page keeps still the battle doesn't play itself: you step through it. */
  const canPlay = isOpen && !isMotionReduced();

  return (
    <OverlayDialog
      open={isOpen}
      onOpenChange={changeOpen}
      size="lg"
      fullScreenOnPhone
      trigger={
        <Button variant="secondary" className={className}>
          <AppIcon icon={appIcons.product.battle} data-icon="inline-start" />
          Watch the battle
        </Button>
      }
      title={`Against ${opponentName}`}
      meta={replay ? getChanceWords(replay.chance, yourName) : null}
      bodyClassName="grid gap-4"
      footer={
        replay ? (
          <>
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
            ) : canPlay ? (
              <Button
                variant="secondary"
                size="icon"
                aria-label={isPlaying ? "Pause" : "Play"}
                onClick={isPlaying ? pause : play}
              >
                <AppIcon
                  icon={
                    isPlaying ? appIcons.actions.pause : appIcons.actions.play
                  }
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
              <AppIcon
                icon={appIcons.actions.skipToEnd}
                data-icon="inline-start"
              />
              Skip
            </Button>
          </>
        ) : null
      }
    >
      {hasChoice ? (
        <ReplayChoice fight={fight} pick={pick} onPick={changePick} />
      ) : null}
      {replay ? (
        <>
          <ReplayStage
            ending={
              isAtEnd
                ? getReplayEnding(replay.score, replay.steps[lastIndex], {
                    theirCount: replay.fighters.theirs.length,
                    theirName,
                    yourCount: replay.fighters.yours.length,
                    yourName,
                  })
                : null
            }
            index={index}
            isPlaying={isPlaying}
            replay={replay}
            turnWord={fight.game.ruleSet === "legends-za" ? "Move" : "Turn"}
          />
          <p className="text-ink-3 copy-meta">
            One typical battle of the many Voydex plays for this estimate. Yours
            can go differently.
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
    </OverlayDialog>
  );
};

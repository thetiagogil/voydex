import { useEffect, useRef, type ReactNode } from "react";

import type { StatusSlug } from "@/modules/reference/features/battle-estimate/domain/move-effects";
import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { SelectControl } from "@/shared/components/fields/select-control";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/shared/components/labels/status-badge";
import { Meter } from "@/shared/components/ui/meter";
import { cn } from "@/shared/utils/cn";
import { isMotionReduced } from "@/shared/utils/motion";

import type {
  BattleReplayView,
  ReplayPick,
} from "../../client/use-battle-replay";
import type { StoryFight, StoryFighter } from "../../data/story-battle-reading";
import type {
  ReplayFighter,
  ReplayMove,
  ReplaySide,
  ReplayStep,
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

/*
 * One side of the battle: who is out, what it has left and who is still to
 * come. On a short screen the picture is smaller and the types go, so the
 * turn under it is on screen without scrolling.
 */
const ReplayCorner = ({
  count,
  faces,
  fighter,
  label,
  name,
  state,
}: {
  /* How many Pokémon its side brought. */
  count: number;
  /* Which way its picture looks: at the other side. */
  faces: "left" | "right";
  fighter: StoryFighter;
  label: string;
  /* Takes its name's place: the pick of who fights, one on one. */
  name?: ReactNode;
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
          "w-16 transition-opacity sm:w-24 [@media(min-height:760px)]:w-24 sm:[@media(min-height:900px)]:w-36",
          percent === 0 && "opacity-40",
        )}
        imageClassName={
          faces === "right" && fighter.imageUrl ? "-scale-x-100" : undefined
        }
      />
      <div className="w-full min-w-0">
        {name ? (
          <div className="flex justify-center">{name}</div>
        ) : (
          <p className="text-ink copy-strong truncate">{pokemon.label}</p>
        )}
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
        className="hidden flex-wrap justify-center [@media(min-height:760px)]:flex"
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

const outcomeLabels: Record<NonNullable<ReplayMove["outcome"]>, string> = {
  charging: "Getting ready",
  missed: "Missed",
  "no-effect": "No effect",
};

/*
 * A move under the Pokémon that used it: its type and name, what it took and
 * how it hit. The one on show is on its type's tint, one from earlier in the
 * turn on white.
 */
const TurnMove = ({ isNow, move }: { isNow: boolean; move: ReplayMove }) => (
  <div
    style={getPokemonTypeCssVariables(move.type)}
    className={cn(
      "grid min-w-0 gap-1.5 rounded-sm p-2.5 text-left transition-colors sm:p-3",
      isNow ? "type-tint" : "bg-surface-2",
    )}
  >
    <div className="flex min-w-0 items-center gap-2">
      <PokemonTypeBadge type={move.type} display="icon" size="md" />
      <p className="text-ink copy-strong min-w-0 flex-1 leading-tight wrap-break-word">
        {/* Its place says who to the eye. */}
        <span className="sr-only">{move.user} uses </span>
        {move.label}
      </p>
    </div>
    {move.damage > 0 ? (
      <p className="text-ink copy-label tabular-nums">
        Takes {Math.max(1, Math.round(move.damage * 100))}% HP
      </p>
    ) : null}
    {move.outcome || move.multiplier !== null || move.crit ? (
      <div className="flex flex-wrap gap-1.5">
        {move.outcome ? (
          <StatusBadge dot={false}>{outcomeLabels[move.outcome]}</StatusBadge>
        ) : null}
        {move.multiplier !== null ? (
          <StatusBadge
            dot={false}
            tone={move.multiplier > 1 ? "danger" : "calm"}
          >
            {move.multiplier}×
          </StatusBadge>
        ) : null}
        {move.crit ? (
          <StatusBadge dot={false} tone="gold">
            Critical hit
          </StatusBadge>
        ) : null}
      </div>
    ) : null}
  </div>
);

/*
 * The turn so far, everything under the side it happened to, so you see where
 * each move comes from. What isn't on either side (the weather, the end)
 * goes across.
 */
const ReplayTurn = ({
  ending,
  index,
  isPlaying,
  steps,
  turnWord,
}: {
  /* How it ended, at the last step. */
  ending: string | null;
  index: number;
  isPlaying: boolean;
  steps: ReplayStep[];
  turnWord: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { turn } = steps[index];
  const first = steps.findIndex((step) => step.turn === turn);
  const events = steps.slice(first, index + 1).flatMap((step, offset) =>
    step.events.map((event, order) => ({
      event,
      isNow: first + offset === index,
      key: `${first + offset}-${order}`,
    })),
  );

  /* A long turn on a short screen: the newest stays in view. */
  useEffect(() => {
    ref.current?.scrollIntoView({
      behavior: isMotionReduced() ? "auto" : "smooth",
      block: "nearest",
    });
  }, [index]);

  const renderSide = (side: ReplaySide | null) =>
    events
      .filter(({ event }) => event.side === side)
      .map(({ event, isNow, key }) => (
        <div key={key} className="animate-fade-up min-w-0">
          {event.kind === "move" ? (
            <TurnMove isNow={isNow} move={event.move} />
          ) : (
            <p
              className={cn(
                "copy-body text-center text-balance",
                isNow ? "text-ink" : "text-ink-3",
              )}
            >
              {event.text}
            </p>
          )}
        </div>
      ));

  return (
    /* Read out as you step; while it plays by itself it would never stop talking. */
    <div
      ref={ref}
      aria-live={isPlaying ? "off" : "polite"}
      className="grid min-h-28 content-start gap-2 [@media(min-height:840px)]:min-h-44"
    >
      <p className="text-ink-3 copy-label text-center tabular-nums">
        {turn ? `${turnWord} ${turn}` : "The start"}
      </p>
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        <div className="grid min-w-0 content-start gap-2">
          {renderSide("your")}
        </div>
        <div className="grid min-w-0 content-start gap-2">
          {renderSide("their")}
        </div>
      </div>
      {renderSide(null)}
      {ending ? (
        <p className="text-ink copy-strong text-center">{ending}</p>
      ) : null}
    </div>
  );
};

/* The step on show: both sides, then the turn so far under them. */
export const StoryBattleStage = ({
  ending,
  fight,
  index,
  isPlaying,
  onPick,
  pick,
  replay: { fighters, steps },
  turnWord,
}: {
  ending: string | null;
  fight: StoryFight;
  index: number;
  isPlaying: boolean;
  onPick: (pick: ReplayPick) => void;
  pick: ReplayPick;
  replay: BattleReplayView;
  turnWord: string;
}) => {
  const step = steps[index];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        <ReplayCorner
          count={fighters.yours.length}
          faces="right"
          fighter={fighters.yours[step.your.index]}
          label="Your side"
          name={
            pick ? (
              <SelectControl
                ariaLabel="Your Pokémon"
                placeholder="Yours"
                size="sm"
                options={toOptions(fight.yours)}
                value={String(pick.your)}
                onValueChange={(value) =>
                  onPick({ ...pick, your: Number(value) })
                }
              />
            ) : undefined
          }
          state={step.your}
        />
        <ReplayCorner
          count={fighters.theirs.length}
          faces="left"
          fighter={fighters.theirs[step.their.index]}
          label="Their side"
          name={
            pick ? (
              <SelectControl
                ariaLabel="Their Pokémon"
                placeholder="Theirs"
                size="sm"
                options={toOptions(fight.theirs)}
                value={String(pick.their)}
                onValueChange={(value) =>
                  onPick({ ...pick, their: Number(value) })
                }
              />
            ) : undefined
          }
          state={step.their}
        />
      </div>
      <ReplayTurn
        ending={ending}
        index={index}
        isPlaying={isPlaying}
        steps={steps}
        turnWord={turnWord}
      />
    </>
  );
};

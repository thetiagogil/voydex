import { Fragment, useEffect, useRef, type ReactNode } from "react";

import type { StatusSlug } from "@/modules/reference/features/battle-estimate/domain/move-effects";
import type { BattlePokemon } from "@/modules/reference/features/battle-estimate/types";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import {
  getPokemonTypeColour,
  getPokemonTypeCssVariables,
} from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { PictureChoice } from "@/shared/components/choices/picture-choice";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/shared/components/labels/status-badge";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import {
  TipBody,
  TipCard,
  TipHead,
  TipNote,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import { Meter } from "@/shared/components/ui/meter";
import { cn } from "@/shared/utils/cn";
import { isMotionReduced } from "@/shared/utils/motion";

import type {
  BattleReplayControls,
  BattleReplayView,
} from "../../client/use-battle-replay";
import type { StoryFight, StoryFighter } from "../../data/story-battle-reading";
import {
  midSentence,
  type ReplayFighter,
  type ReplayMove,
  type ReplaySide,
  type ReplayStep,
} from "../../data/story-battle-replay";

/* A status as the games' HP boxes shorten it, and its word for screen readers. */
const statusBadges: Record<
  StatusSlug,
  { label: string; short: string; tone: StatusBadgeTone }
> = {
  brn: { label: "Burned", short: "BRN", tone: "danger" },
  frz: { label: "Frozen", short: "FRZ", tone: "calm" },
  par: { label: "Paralyzed", short: "PAR", tone: "warn" },
  psn: { label: "Poisoned", short: "PSN", tone: "danger" },
  slp: { label: "Asleep", short: "SLP", tone: "neutral" },
  tox: { label: "Badly poisoned", short: "PSN", tone: "danger" },
};

/* Green above half, amber to a fifth, then red, as the games' HP bars are. */
const getHpFill = (hp: number) =>
  hp > 0.5 ? "var(--ok)" : hp > 0.2 ? "var(--warn)" : "var(--danger)";

/*
 * Everyone a side brought, in one row (three across on a phone, so each is
 * easy to press): the one that is out ringed, those that fainted faded. One on
 * one it is the same row, and pressing one sends it to fight.
 */
const ReplayTeam = ({
  fainted = [],
  fighters,
  label,
  onPick,
  out,
}: {
  fainted?: number[];
  fighters: StoryFighter[];
  label: string;
  onPick?: (index: number) => void;
  /* Which one is out. */
  out: number;
}) => (
  <div
    role="group"
    aria-label={label}
    className="flex flex-wrap justify-center gap-1 max-md:max-w-32 max-md:gap-3"
  >
    {onPick ? null : (
      <p className="sr-only">
        {fighters.length - fainted.length} of {fighters.length} left
      </p>
    )}
    {fighters.map(({ imageUrl, side: { pokemon } }, index) => {
      const hasFainted = fainted.includes(index);

      return (
        <PictureChoice
          key={index}
          size="sm"
          label={`${pokemon.label}, Lv. ${pokemon.level}`}
          picked={index === out && !hasFainted}
          onClick={onPick && (() => onPick(index))}
          still={!onPick}
        >
          <PokemonAvatar
            decorative
            className={cn(
              "size-7 transition-opacity",
              hasFainted && "opacity-30 grayscale",
            )}
            detail={`Lv. ${pokemon.level}`}
            imageUrl={imageUrl}
            name={pokemon.label}
            typeSlugs={pokemon.types}
          />
        </PictureChoice>
      );
    })}
  </div>
);

/* What it can use: each move with its type, power and category. */
const FighterMovesTip = ({ pokemon }: { pokemon: BattlePokemon }) => {
  /* Its attacks aren't known, so ones of its types stand in for them. */
  const isByType = pokemon.moves.some(({ slug }) => slug === null);

  return (
    <TipCard tint={getPokemonTypeColour(pokemon.types[0])} width="sm">
      <TipHead name={`${pokemon.label}'s moves`} />
      <TipBody>
        <TipRows>
          {pokemon.moves.map((move, index) => (
            <TipRow
              key={index}
              leading={
                <PokemonTypeBadge
                  type={move.typeSlug}
                  display="icon"
                  size="md"
                />
              }
              name={move.slug === null ? `${move.name} move` : move.name}
              detail={
                move.category === "status"
                  ? "Status"
                  : move.power
                    ? `Power ${move.power}`
                    : "Power varies"
              }
            />
          ))}
        </TipRows>
        {isByType ? (
          <TipNote>
            Voydex doesn&apos;t know its attacks, so it uses its types.
          </TipNote>
        ) : null}
      </TipBody>
    </TipCard>
  );
};

/* One side of the battle: who is out, what it has left and who else it brought. */
const ReplayCorner = ({
  faces,
  fighters,
  label,
  state,
  team,
}: {
  /* Which way its picture looks: at the other side. */
  faces: "left" | "right";
  fighters: StoryFighter[];
  label: string;
  state: ReplayFighter;
  /* Everyone it brought (`ReplayTeam`). */
  team: ReactNode;
}) => {
  const fighter = fighters[state.index];
  const { pokemon } = fighter.side;
  /* A Pokémon still standing never shows 0%. */
  const percent = state.hp > 0 ? Math.max(1, Math.round(state.hp * 100)) : 0;

  return (
    <section
      aria-label={label}
      className="grid min-w-0 content-start justify-items-center gap-1.5 text-center"
    >
      <ExplanatoryTip
        side="bottom"
        trigger={
          <button
            type="button"
            aria-label={`${pokemon.label}'s moves`}
            className="focus-ring relative cursor-help rounded-full"
          />
        }
        content={<FighterMovesTip pokemon={pokemon} />}
      >
        <PokemonPortrait
          alt=""
          name={pokemon.label}
          imageUrl={fighter.imageUrl}
          type={pokemon.types[0]}
          loading="eager"
          className={cn(
            "w-20 transition-opacity lg:w-24 max-lg:[@media(max-height:760px)]:w-14",
            percent === 0 && "opacity-40",
          )}
          imageClassName={
            faces === "right" && fighter.imageUrl ? "-scale-x-100" : undefined
          }
        />
        {/* Says there is more to see, before any hover and on a phone. */}
        <IconDisc size="xs" className="absolute right-0 bottom-0">
          <AppIcon icon={appIcons.product.details} size="sm" />
        </IconDisc>
      </ExplanatoryTip>
      <p className="text-ink copy-strong max-w-full truncate">
        {pokemon.label}
      </p>
      {/* As tall with a status as without one, so nothing below moves. */}
      <div className="flex h-6 items-center justify-center gap-1.5">
        <p className="text-ink-3 copy-label mr-0.5 whitespace-nowrap tabular-nums">
          Lv. {pokemon.level}
        </p>
        {pokemon.types.map((type) => (
          <PokemonTypeBadge key={type} type={type} display="icon" size="sm" />
        ))}
        {state.status ? (
          <StatusBadge tone={statusBadges[state.status].tone}>
            <span aria-hidden>{statusBadges[state.status].short}</span>
            <span className="sr-only">{statusBadges[state.status].label}</span>
          </StatusBadge>
        ) : null}
      </div>
      <Meter
        aria-label={`${pokemon.label}'s HP`}
        fill={getHpFill(state.hp)}
        glides
        value={percent}
        valueText={`${percent}%`}
      />
      <p aria-hidden className="text-ink copy-label leading-none tabular-nums">
        {percent}%
      </p>
      {team}
    </section>
  );
};

const toPercent = (share: number) =>
  `${Math.max(1, Math.round(Math.abs(share) * 100))}%`;

/* What kept a move from doing anything, in words; null when nothing did. */
const getOutcomeWords = ({ outcome, target, user }: ReplayMove) => {
  switch (outcome) {
    case "charging":
      return "Gets ready to strike next turn";
    case "failed":
      return "Fails, it only works on the first turn out";
    case "missed":
      return "Misses";
    case "no-effect":
      return `Has no effect on ${midSentence(target)}`;
    case "stuck":
      return `None of ${midSentence(user)}'s moves can hurt ${midSentence(target)}`;
    case null:
      return null;
  }
};

const MoveBadges = ({ move }: { move: ReplayMove }) => (
  <>
    {move.multiplier !== null ? (
      <StatusBadge dot={false} tone={move.multiplier > 1 ? "danger" : "calm"}>
        {move.multiplier}×
      </StatusBadge>
    ) : null}
    {move.crit ? (
      <StatusBadge dot={false} tone="gold">
        Critical hit
      </StatusBadge>
    ) : null}
  </>
);

const HpChange = ({ change }: { change: number }) =>
  change ? (
    <span
      className={cn(
        "copy-label ml-1.5 whitespace-nowrap tabular-nums",
        change > 0 ? "text-ok-deep" : "text-danger-deep",
      )}
    >
      {change > 0 ? "+" : "−"}
      {toPercent(change)} HP
    </span>
  ) : null;

type Fighters = BattleReplayView["fighters"];

/*
 * What happened to one side, under that side: the HP a hit took off it, a
 * status, a faint. The weather is on neither, so in the middle.
 */
const Effect = ({
  change,
  isNow,
  side,
  text,
}: {
  change: number;
  isNow: boolean;
  side: ReplaySide | null;
  text: string;
}) => (
  <span
    className={cn(
      "copy-body block text-balance",
      isNow ? "text-ink" : "text-ink-2",
      side === "your"
        ? "pr-10 pl-15"
        : side
          ? "pr-15 pl-10 text-right"
          : "text-center",
    )}
  >
    {text}
    <HpChange change={change} />
  </span>
);

/* A move, on the side of the Pokémon that used it, on its type's tint. */
const MoveBubble = ({
  fighter,
  isNow,
  move,
  side,
}: {
  fighter: StoryFighter;
  isNow: boolean;
  move: ReplayMove;
  side: ReplaySide;
}) => {
  const { pokemon } = fighter.side;
  const words = getOutcomeWords(move);

  return (
    <span
      className={cn(
        "flex min-w-0 items-end gap-2",
        side === "their" && "flex-row-reverse",
      )}
    >
      <PokemonAvatar
        decorative
        noTip="covered"
        className="size-10 shrink-0"
        imageUrl={fighter.imageUrl}
        name={pokemon.label}
        typeSlugs={pokemon.types}
      />
      <span
        style={getPokemonTypeCssVariables(move.type)}
        className={cn(
          "grid max-w-4/5 min-w-0 gap-1 rounded-lg px-3 py-2 transition-colors",
          side === "your" ? "rounded-bl-xs" : "rounded-br-xs",
          isNow
            ? "bg-[color-mix(in_oklab,var(--t)_18%,var(--surface))]"
            : "bg-surface-2",
        )}
      >
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <PokemonTypeBadge type={move.type} display="icon" size="md" />
          <span className="text-ink copy-strong min-w-0 leading-tight wrap-break-word">
            <span className="sr-only">{move.user} uses </span>
            {move.label}
          </span>
          <MoveBadges move={move} />
        </span>
        {words ? <span className="text-ink copy-body">{words}</span> : null}
      </span>
    </span>
  );
};

/*
 * One step: each move beside the Pokémon that used it, and each thing that
 * came of it across, beside the one it happened to.
 */
const StepLines = ({
  fighters,
  isNow,
  step,
}: {
  fighters: Fighters;
  isNow: boolean;
  step: ReplayStep;
}) => (
  <span className="grid min-w-0 gap-1">
    {step.events.map((event, index) => {
      if (event.kind === "note") {
        return (
          <Effect
            key={index}
            change={event.hpChange}
            isNow={isNow}
            side={event.side}
            text={event.text}
          />
        );
      }

      const { move, side } = event;

      return (
        <Fragment key={index}>
          <MoveBubble
            fighter={
              side === "your"
                ? fighters.yours[step.your.index]
                : fighters.theirs[step.their.index]
            }
            isNow={isNow}
            move={move}
            side={side}
          />
          {move.damage > 0 ? (
            <Effect
              change={-move.damage}
              isNow={isNow}
              side={side === "your" ? "their" : "your"}
              text={move.target}
            />
          ) : null}
        </Fragment>
      );
    })}
  </span>
);

const TurnLabel = ({ children }: { children: ReactNode }) => (
  <p className="text-ink-3 copy-label before:bg-line after:bg-line flex items-center gap-3 tabular-nums before:h-px before:flex-1 before:content-[''] after:h-px after:flex-1 after:content-['']">
    {children}
  </p>
);

/*
 * The battle so far, turn by turn, the newest last and kept in view, unless
 * you scrolled up to read while it plays. In the full history each step
 * takes you back to it.
 */
export const StoryBattleFlow = ({
  battle: { goTo, handOn, index, isPlaying, pane },
  ending,
  replay: { fighters, steps },
  turnWord,
}: {
  battle: BattleReplayControls;
  /* How it ended, at the last step. */
  ending: string | null;
  replay: BattleReplayView;
  turnWord: string;
}) => {
  const end = useRef<HTMLDivElement>(null);
  const isEndInView = useRef(true);
  const isHistory = pane === "history";

  useEffect(() => {
    if (!end.current || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      isEndInView.current = entry.isIntersecting;
    });

    observer.observe(end.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPlaying && !isEndInView.current) {
      return;
    }

    end.current?.scrollIntoView?.({
      behavior: isHistory || isMotionReduced() ? "auto" : "smooth",
      block: "end",
    });
    /* Only a new step moves it, not a pause. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, isHistory]);

  return (
    <div className="grid content-start gap-4">
      {steps.slice(0, index + 1).map((step, at) => {
        const lines = (
          <StepLines fighters={fighters} isNow={at === index} step={step} />
        );

        return (
          <Fragment key={at}>
            {at === 0 || steps[at - 1].turn !== step.turn ? (
              <TurnLabel>
                {step.turn ? `${turnWord} ${step.turn}` : "The start"}
              </TurnLabel>
            ) : null}
            {isHistory ? (
              <button
                type="button"
                aria-current={at === index ? "step" : undefined}
                onClick={() => {
                  /* Back at the battle, on the button that opens this again. */
                  handOn(at === 0 ? "start" : "turn");
                  goTo(at);
                }}
                className="focus-ring min-w-0 rounded-sm text-left transition-opacity hover:opacity-75"
              >
                {lines}
              </button>
            ) : (
              <div className="animate-fade-up min-w-0">{lines}</div>
            )}
          </Fragment>
        );
      })}
      {ending ? (
        <p className="text-ink copy-strong text-center">{ending}</p>
      ) : null}
      <div ref={end} className="h-px scroll-mb-5" />
    </div>
  );
};

/*
 * For a screen reader: the step on show and how it ended, read out as you
 * step. Nothing while it plays by itself, which would never stop talking,
 * and only this step after a skip, not every one skipped.
 */
export const StoryBattleStatus = ({
  battle: { index, isPlaying },
  ending,
  replay: { fighters, steps },
}: {
  battle: BattleReplayControls;
  ending: string | null;
  replay: BattleReplayView;
}) => (
  <div role="status" className="sr-only">
    {index > 0 && !isPlaying ? (
      <>
        <StepLines fighters={fighters} isNow step={steps[index]} />
        {ending}
      </>
    ) : null}
  </div>
);

/* Both sides as they stand, over the flow: who is out, one on one your pick. */
export const StoryBattleField = ({
  battle: { changePick, index, pick },
  fight,
  replay: { fighters, steps },
}: {
  battle: BattleReplayControls;
  fight: StoryFight;
  replay: BattleReplayView;
}) => {
  const step = steps[index];
  /* Everyone it brought, or one on one everyone it could be. */
  const getTeam = (side: ReplaySide, team: keyof Fighters) => {
    const brought = pick ? fight[team] : fighters[team];
    const owner = side === "your" ? "Your" : "Their";

    return brought.length > 1 ? (
      <ReplayTeam
        fainted={pick ? undefined : step[side].fainted}
        fighters={brought}
        label={`${owner} ${pick ? "Pokémon" : "team"}`}
        onPick={pick ? (to) => changePick({ ...pick, [side]: to }) : undefined}
        out={pick ? pick[side] : step[side].index}
      />
    ) : null;
  };

  return (
    <div className="grid grid-cols-2 gap-6 sm:gap-8">
      <ReplayCorner
        faces="right"
        fighters={fighters.yours}
        label="Your side"
        state={step.your}
        team={getTeam("your", "yours")}
      />
      <ReplayCorner
        faces="left"
        fighters={fighters.theirs}
        label="Their side"
        state={step.their}
        team={getTeam("their", "theirs")}
      />
    </div>
  );
};

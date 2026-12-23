import type { BattleReplay } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type {
  BattleEvent,
  SkipReason,
} from "@/modules/reference/features/battle-estimate/domain/battle-turns";
import type { StatusSlug } from "@/modules/reference/features/battle-estimate/domain/move-effects";
import type { BattleSide } from "@/modules/reference/features/battle-estimate/types";

/*
 * A battle the estimate played, as steps to show one at a time: who is out,
 * what each has left, and what just happened in words.
 */

type ReplaySide = "their" | "your";

export type ReplayFighter = {
  /* What it has left, from 0 to 1. */
  hp: number;
  /* Which of its side's Pokémon it is, counting from 0. */
  index: number;
  /* How many of its side can still battle, this one included. */
  left: number;
  status: StatusSlug | null;
};

export type ReplayStep = {
  lines: string[];
  their: ReplayFighter;
  /* 0 before the first turn. */
  turn: number;
  your: ReplayFighter;
};

const statusLines: Record<StatusSlug | "confusion" | "drowsy", string> = {
  brn: "is burned",
  confusion: "is confused",
  drowsy: "grows drowsy",
  frz: "is frozen solid",
  par: "is paralyzed",
  psn: "is poisoned",
  slp: "falls asleep",
  tox: "is badly poisoned",
};

const skipLines: Record<SkipReason, string> = {
  asleep: "is fast asleep",
  confused: "is confused and hurts itself",
  flinch: "flinches and can't move",
  frozen: "is frozen solid and can't move",
  loafing: "loafs around and does nothing",
  paralysed: "is paralyzed and can't move",
  recharging: "has to rest this turn",
};

const weatherLines = {
  Hail: "It starts to hail.",
  Rain: "It starts to rain.",
  Sand: "A sandstorm starts.",
  Snow: "It starts to snow.",
  Sun: "The sunlight turns harsh.",
} as const;

/* "Comet uses Giga Drain. It hits for 2×, a critical hit." */
const getMoveLine = (
  event: Extract<BattleEvent, { kind: "move" }>,
  name: string,
) => {
  const move = event.byType
    ? `${/^[aeiou]/i.test(event.move) ? "an" : "a"} ${event.move} move`
    : event.style && event.style !== "standard"
      ? `${event.move} in ${event.style} style`
      : event.move;

  if (event.charging) {
    return `${name} gets ready to use ${move}.`;
  }

  const used = `${name} uses ${move}.`;

  if (event.missed) {
    return `${used} It misses.`;
  }

  if (event.isStatus) {
    return used;
  }

  if (event.damage <= 0) {
    return `${used} It has no effect.`;
  }

  const isPlain = event.multiplier === null || event.multiplier === 1;

  return isPlain
    ? event.crit
      ? `${used} A critical hit.`
      : used
    : `${used} It hits for ${event.multiplier}×${event.crit ? ", a critical hit" : ""}.`;
};

/* The names a battle's lines use: theirs says so where both sides share one. */
const getNames = (yours: BattleSide[], theirs: BattleSide[]) => {
  const yourNames = new Set(yours.map(({ pokemon }) => pokemon.label));

  return {
    their: theirs.map(({ pokemon }) =>
      yourNames.has(pokemon.label) ? `Their ${pokemon.label}` : pokemon.label,
    ),
    your: yours.map(({ pokemon }) => pokemon.label),
  };
};

/*
 * The log as steps. A move, a lost turn or a Pokémon coming out starts a
 * step, and what follows from it (a status, a faint) joins its lines. HP
 * that changes again starts a step of its own, so a hit and the berry eaten
 * after it each show on the bar.
 */
export const getReplaySteps = (
  log: BattleEvent[],
  yours: BattleSide[],
  theirs: BattleSide[],
): ReplayStep[] => {
  const names = getNames(yours, theirs);
  const steps: ReplayStep[] = [];
  const now: Record<ReplaySide, ReplayFighter> = {
    their: { hp: 1, index: 0, left: theirs.length, status: null },
    your: { hp: 1, index: 0, left: yours.length, status: null },
  };
  /* The sides whose HP this step has already moved. */
  let moved = new Set<ReplaySide>();
  let isNewStep = true;
  let turn = 0;
  /* What came just before the event being read. */
  let before: BattleEvent["kind"] | null = null;

  const nameOf = (side: ReplaySide) => names[side][now[side].index];
  const add = (
    line: string,
    { hp, starts = false }: { hp?: ReplaySide; starts?: boolean } = {},
  ) => {
    if (starts || isNewStep || (hp && moved.has(hp))) {
      steps.push({ lines: [], their: now.their, turn, your: now.your });
      moved = new Set();
      isNewStep = false;
    }

    if (hp) {
      moved.add(hp);
    }

    const step = steps[steps.length - 1];

    step.lines.push(line);
    step.their = { ...now.their };
    step.your = { ...now.your };
  };

  for (const event of log) {
    switch (event.kind) {
      case "turn":
        turn += 1;
        isNewStep = true;
        now.their.status = event.theirStatus;
        now.your.status = event.yourStatus;
        break;
      case "enter": {
        const fighter = now[event.side];

        fighter.hp = event.hp;
        fighter.index = event.index;
        fighter.status = event.status;
        add(`${nameOf(event.side)} comes out.`, {
          /* Whoever comes out after a faint, not both who open the battle. */
          starts: before === "faint",
        });
        break;
      }
      case "move": {
        const target = event.side === "your" ? "their" : "your";

        now[target].hp = event.targetHp;
        add(getMoveLine(event, nameOf(event.side)), {
          hp: event.damage > 0 ? target : undefined,
          /* The move that follows waking up joins its line. */
          starts: before !== "recover",
        });
        break;
      }
      case "skip":
        now[event.side].hp = event.hp;
        add(`${nameOf(event.side)} ${skipLines[event.reason]}.`, {
          hp: event.reason === "confused" ? event.side : undefined,
          starts: true,
        });
        break;
      case "recover":
        now[event.side].status = null;
        add(
          `${nameOf(event.side)} ${event.from === "asleep" ? "wakes up" : "thaws out"} and can move again.`,
          { starts: true },
        );
        break;
      case "hurt":
        now[event.side].hp = event.hp;
        add(`${nameOf(event.side)} is hurt by ${event.by}.`, {
          hp: event.side,
        });
        break;
      case "heal":
        now[event.side].hp = event.hp;
        add(`${nameOf(event.side)} wins back HP with ${event.by}.`, {
          hp: event.side,
        });
        break;
      case "status":
        if (event.status !== "confusion" && event.status !== "drowsy") {
          now[event.side].status = event.status;
        }

        add(`${nameOf(event.side)} ${statusLines[event.status]}.`);
        break;
      case "berry": {
        const heals = event.hp !== now[event.side].hp;

        if (!heals) {
          now[event.side].status = null;
        }

        now[event.side].hp = event.hp;
        add(`${nameOf(event.side)} eats its ${event.item}.`, {
          hp: heals ? event.side : undefined,
        });
        break;
      }
      case "endure":
        add(`${nameOf(event.side)} holds on with ${event.by}.`);
        break;
      case "weather":
        add(weatherLines[event.weather]);
        break;
      case "faint":
        now[event.side].hp = 0;
        now[event.side].left -= 1;
        now[event.side].status = null;
        add(`${nameOf(event.side)} faints.`);
        break;
    }

    before = event.kind;
  }

  return steps;
};

/*
 * Your win chance in words, to the nearest 5%: the estimate's fights don't
 * tell 71% from 73%, and it stops early once a battle is one-sided.
 */
export const getChanceWords = (chance: number, who: string) => {
  const percent = Math.round(chance * 20) * 5;
  const verb = who === "You" ? "win" : "wins";

  return percent >= 95
    ? `${who} ${verb} almost every time`
    : percent <= 5
      ? `${who} almost never ${verb}`
      : `${who} ${verb} about ${percent}% of the time`;
};

/* How it ended: "You win with 3 of your 6 left." */
export const getReplayEnding = (
  score: BattleReplay["score"],
  last: ReplayStep,
  {
    theirName,
    theirCount,
    yourName,
    yourCount,
  }: {
    theirCount: number;
    theirName: string;
    yourCount: number;
    yourName: string;
  },
) => {
  if (score === 0.5) {
    return "Nobody wins this one.";
  }

  const won = score === 1;
  const name = won ? yourName : theirName;
  const count = won ? yourCount : theirCount;
  const { hp, left } = won ? last.your : last.their;
  const verb = name === "You" ? "win" : "wins";

  return count > 1
    ? `${name} ${verb} with ${left} of ${count} Pokémon left.`
    : `${name} ${verb} with ${Math.max(1, Math.round(hp * 100))}% of its HP left.`;
};

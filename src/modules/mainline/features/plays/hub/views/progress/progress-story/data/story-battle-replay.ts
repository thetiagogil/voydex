import type { BattleReplay } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type {
  BattleEvent,
  SkipReason,
} from "@/modules/reference/features/battle-estimate/domain/battle-turns";
import type {
  BattleStat,
  StatBoosts,
  StatusSlug,
} from "@/modules/reference/features/battle-estimate/domain/move-effects";
import type { BattleSide } from "@/modules/reference/features/battle-estimate/types";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

/*
 * A battle the estimate played, as steps to show one at a time: who is out,
 * what each has left, and what just happened in words.
 */

export type ReplaySide = "their" | "your";

/* A move as its card shows it. */
export type ReplayMove = {
  crit: boolean;
  /* What it took off the other side, as a share of its full HP. */
  damage: number;
  /* "Lava Plume", or "Water move" where only its type is known. */
  label: string;
  /* Null for a plain hit, and where the types don't count. */
  multiplier: number | null;
  /* What kept it from doing anything this turn; `stuck` when no move of its user's would. */
  outcome: "charging" | "failed" | "missed" | "no-effect" | "stuck" | null;
  /* Who it was used on. */
  target: string;
  type: PokemonTypeSlug;
  user: string;
};

/* One thing that happened, under the side it happened to; the weather is on neither. */
export type ReplayEvent =
  | { kind: "move"; move: ReplayMove; side: ReplaySide }
  | {
      kind: "note";
      /* The HP it won back or lost, as a share of its full HP. */
      hpChange: number;
      side: ReplaySide | null;
      text: string;
    };

export type ReplayFighter = {
  /* Those of its side that have fainted, by their place on it. */
  fainted: number[];
  /* What it has left, from 0 to 1. */
  hp: number;
  /* Which of its side's Pokémon it is, counting from 0. */
  index: number;
  status: StatusSlug | null;
};

export type ReplayStep = {
  events: ReplayEvent[];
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

const statNames: Record<BattleStat, string> = {
  accuracy: "accuracy",
  atk: "Attack",
  def: "Defense",
  evasion: "evasion",
  spa: "Sp. Atk",
  spd: "Sp. Def",
  spe: "Speed",
};

const listNames = new Intl.ListFormat("en-GB", { type: "conjunction" });

/* How far stats go, as the games say it: one stage, two, or three and more. */
const getStatVerb = (change: number, isOne: boolean) => {
  const verb = `${change > 0 ? "rise" : "fall"}${isOne ? "s" : ""}`;
  const size = Math.abs(change);

  return size === 1
    ? verb
    : size === 2
      ? `${verb} ${change > 0 ? "sharply" : "harshly"}`
      : `${verb} ${change > 0 ? "drastically" : "severely"}`;
};

/* "Attack and Speed rise": one line for each different change. */
const getStatLines = (changes: StatBoosts) =>
  [...new Set(Object.values(changes))].map((change) => {
    const names = Object.entries(changes).flatMap(([stat, value]) =>
      value === change ? [statNames[stat as BattleStat]] : [],
    );

    return `${listNames.format(names)} ${getStatVerb(change, names.length === 1)}`;
  });

const weatherLines = {
  Hail: "It starts to hail.",
  Rain: "It starts to rain.",
  Sand: "A sandstorm starts.",
  Snow: "It starts to snow.",
  Sun: "The sunlight turns harsh.",
} as const;

const getMove = (
  event: Extract<BattleEvent, { kind: "move" }>,
  user: string,
  target: string,
  damage: number,
): ReplayMove => ({
  crit: event.crit,
  damage,
  label: event.byType
    ? `${event.move} move`
    : event.style && event.style !== "standard"
      ? `${event.move}, ${event.style} style`
      : event.move,
  multiplier:
    event.damage > 0 && event.multiplier !== 1 ? event.multiplier : null,
  outcome: event.charging
    ? "charging"
    : event.missed
      ? "missed"
      : event.failed
        ? "failed"
        : event.hasNoEffect
          ? "no-effect"
          : event.isStatus || event.damage > 0
            ? null
            : event.isStuck
              ? "stuck"
              : "no-effect",
  target,
  type: event.type,
  user,
});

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
    their: { fainted: [], hp: 1, index: 0, status: null },
    your: { fainted: [], hp: 1, index: 0, status: null },
  };
  /* The sides whose HP this step has already moved. */
  let moved = new Set<ReplaySide>();
  let isNewStep = true;
  let turn = 0;
  /* What came just before the event being read. */
  let before: BattleEvent["kind"] | null = null;

  const nameOf = (side: ReplaySide) => names[side][now[side].index];
  const add = (
    event: ReplayEvent,
    { hp, starts = false }: { hp?: ReplaySide; starts?: boolean } = {},
  ) => {
    if (starts || isNewStep || (hp && moved.has(hp))) {
      steps.push({ events: [], their: now.their, turn, your: now.your });
      moved = new Set();
      isNewStep = false;
    }

    if (hp) {
      moved.add(hp);
    }

    const step = steps[steps.length - 1];

    step.events.push(event);
    step.their = { ...now.their };
    step.your = { ...now.your };
  };
  /* "Comet faints.", with the HP it has after it where that changes. */
  const note = (
    side: ReplaySide,
    words: string,
    { hp, starts }: { hp?: number; starts?: boolean } = {},
  ) => {
    const hpChange = hp === undefined ? 0 : hp - now[side].hp;

    now[side].hp = hp ?? now[side].hp;
    add(
      {
        hpChange,
        kind: "note",
        side,
        text: `${nameOf(side)} ${words}.`,
      },
      { hp: hpChange ? side : undefined, starts },
    );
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
        note(event.side, "comes out", {
          /* Whoever comes out after a faint, not both who open the battle. */
          starts: before === "faint",
        });
        break;
      }
      case "move": {
        const target = event.side === "your" ? "their" : "your";
        const damage = Math.max(0, now[target].hp - event.targetHp);

        now[target].hp = event.targetHp;
        add(
          {
            kind: "move",
            move: getMove(event, nameOf(event.side), nameOf(target), damage),
            side: event.side,
          },
          {
            hp: event.damage > 0 ? target : undefined,
            /* The move that follows waking up joins its line. */
            starts: before !== "recover",
          },
        );
        break;
      }
      case "skip":
        note(event.side, skipLines[event.reason], {
          hp: event.hp,
          starts: true,
        });
        break;
      case "recover":
        now[event.side].status = null;
        note(
          event.side,
          `${event.from === "asleep" ? "wakes up" : "thaws out"} and can move again`,
          { starts: true },
        );
        break;
      case "hurt":
        note(event.side, `is hurt by ${event.by}`, { hp: event.hp });
        break;
      case "heal":
        note(event.side, `wins back HP with ${event.by}`, { hp: event.hp });
        break;
      case "status":
        if (event.status !== "confusion" && event.status !== "drowsy") {
          now[event.side].status = event.status;
        }

        note(event.side, statusLines[event.status]);
        break;
      case "boost":
        for (const line of getStatLines(event.changes)) {
          add({
            hpChange: 0,
            kind: "note",
            side: event.side,
            text: `${nameOf(event.side)}'s ${line}.`,
          });
        }

        break;
      case "berry": {
        if (event.hp === now[event.side].hp) {
          now[event.side].status = null;
        }

        note(event.side, `eats its ${event.item}`, { hp: event.hp });
        break;
      }
      case "endure":
        note(event.side, `holds on with ${event.by}`);
        break;
      case "weather":
        add({
          hpChange: 0,
          kind: "note",
          side: null,
          text: weatherLines[event.weather],
        });
        break;
      case "faint":
        now[event.side].hp = 0;
        now[event.side].fainted = [
          ...now[event.side].fainted,
          now[event.side].index,
        ];
        now[event.side].status = null;
        note(event.side, "faints");
        break;
    }

    before = event.kind;
  }

  return steps;
};

/*
 * Who a battle's title and ending name: you against them, or the two picked
 * for a fight one on one, by the names its lines use.
 */
export const getReplayNames = (
  pair: { their: BattleSide; your: BattleSide } | null,
  opponentName: string,
) => {
  if (!pair) {
    return { their: opponentName, your: "You" };
  }

  const names = getNames([pair.your], [pair.their]);

  return { their: names.their[0], your: names.your[0] };
};

/*
 * Your win chance in words, to the nearest 5%: the estimate's fights don't
 * tell 71% from 73%. Past 90% and under 10% it gives no number, as the
 * estimate stops early once a battle is that one-sided and can't tell 3%
 * from 15%.
 */
export const getChanceWords = (chance: number, who: string) => {
  const percent = Math.round(chance * 20) * 5;
  const verb = who === "You" ? "win" : "wins";

  return percent >= 90
    ? `${who} nearly always ${verb}`
    : percent <= 10
      ? `${who} rarely ${verb}`
      : `${who} ${verb} about ${percent}% of the time`;
};

/* A name as it reads inside a sentence: "their Pikachu", not "Their Pikachu". */
export const midSentence = (name: string) => name.replace(/^Their /, "their ");

/*
 * How it ended: "You win with 3 of 6 Pokémon left." With one Pokémon on the
 * winning side it says whose HP it is: "You win. Squirtle has 45% of its HP
 * left.", or "Squirtle wins with 45% of its HP left." one on one.
 */
export const getReplayEnding = (
  score: BattleReplay["score"],
  last: ReplayStep,
  {
    their,
    your,
  }: Record<
    "their" | "your",
    {
      count: number;
      name: string;
      /* Its one Pokémon, where the side goes by another name (you, a trainer). */
      pokemon: string | null;
    }
  >,
) => {
  if (score === 0.5) {
    return "Nobody wins this one.";
  }

  const won = score === 1;
  const { count, name, pokemon } = won ? your : their;
  const { fainted, hp } = won ? last.your : last.their;
  /* "You win", and so do two trainers who battle as a pair (Tate & Liza). */
  const verb = name === "You" || name.includes(" & ") ? "win" : "wins";
  const hpLeft = `${Math.max(1, Math.round(hp * 100))}% of its HP left`;

  if (count > 1) {
    return `${name} ${verb} with ${count - fainted.length} of ${count} Pokémon left.`;
  }

  return pokemon && pokemon !== name
    ? `${name} ${verb}. ${pokemon} has ${hpLeft}.`
    : `${name} ${verb} with ${hpLeft}.`;
};

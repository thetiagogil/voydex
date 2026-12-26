import type {
  MatchupState,
  StoryMatchupBattle,
  StoryMemberReading,
} from "@/modules/mainline/public-story-battles";
import type { Type } from "@/modules/reference/types";

import type { PlanJoin } from "./plan-battle-joins";

/* How one planned Pokémon does over the whole story. */
export type PlanBattleMember = {
  /* The battles it is there for, by how it does in each. */
  byRole: Record<MatchupState, StoryMatchupBattle[]>;
  /* How many battles it is there for. */
  fights: number;
  join: PlanJoin | null;
  slot: number;
  /*
   * The level you catch it at, where that is too far above some battles for
   * it to be there; null when it never waits for your team.
   */
  tooStrongAt: number | null;
  /* A place to catch it that Story's roadmap leaves out, so it may join sooner. */
  unplaced: string | null;
};

/* A type nobody has a move for, and in how many of the harder battles it would help. */
export type PlanBattleGap = { battles: number; type: Type };

export type PlanBattleSummary = {
  /* The battles your team fights, in Story order. */
  battles: {
    battle: StoryMatchupBattle;
    /* The slot of the one that does best in it; null while all are At risk. */
    best: number | null;
    state: MatchupState | null;
  }[];
  counts: Record<MatchupState, number>;
  gaps: PlanBattleGap[];
  members: PlanBattleMember[];
};

/* Hardest first: a battle that depends on an open choice counts as its hardest. */
const hardestFirst: MatchupState[] = ["challenging", "balanced", "strong"];

/* The reading a battle counts by: its only one, or the hardest of its versions. */
const getCountedReading = (battle: StoryMatchupBattle) => {
  const readings = [
    { members: battle.members, reading: battle.reading },
    ...battle.versions,
  ];

  for (const state of hardestFirst) {
    const found = readings.find(({ reading }) => reading?.state === state);

    if (found) return found;
  }

  return readings[0];
};

const roleRank: Record<MatchupState, number> = {
  balanced: 1,
  challenging: 0,
  strong: 2,
};

/* How well one of yours does in a battle: its role, then the duels it wins. */
const getScore = ({
  duels,
  lands,
  role,
}: Omit<StoryMemberReading, "bestHit">) =>
  (role ? roleRank[role] : 0) * 10 +
  (duels.length
    ? duels.reduce(
        (sum, duel) =>
          sum +
          (duel.outcome === "wins" ? 2 : duel.outcome === "close" ? 1 : 0),
        0,
      ) / duels.length
    : 0) +
  lands.length / 100;

/* The types that would help most: past these, nearly every type helps somewhere. */
const gapsShown = 5;

/* Which slot a stand-in team member fills, by the id it was given. */
export const getPlanMemberKey = (slot: number) => `plan-${slot}`;

export const summarizePlanBattles = ({
  battles,
  joins,
}: {
  /* Every battle, in Story order. */
  battles: readonly StoryMatchupBattle[];
  joins: readonly Omit<PlanBattleMember, "byRole" | "fights">[];
}): PlanBattleSummary => {
  const fought = battles
    .filter((battle) => battle.playerSide === "own-team" && battle.party)
    .map((battle) => {
      const { members, reading } = getCountedReading(battle);

      return { battle, members, reading, state: reading?.state ?? null };
    });
  const slotByKey = new Map<string | null, number>(
    joins.map(({ slot }) => [getPlanMemberKey(slot), slot]),
  );
  const getBest = (members: (typeof fought)[number]["members"]) => {
    /* At risk itself, it isn't the one to send, even where it does best. */
    let best: { key: string | null; score: number } | null = null;

    for (const reading of members) {
      const score = getScore(reading);

      if (reading.role === "challenging") continue;

      if (!best || score > best.score) {
        best = { key: reading.member.play_pokemon_id, score };
      }
    }

    return best ? (slotByKey.get(best.key) ?? null) : null;
  };
  const gaps = new Map<string, PlanBattleGap>();

  for (const { reading, state } of fought) {
    if (state === "strong") continue;

    for (const type of reading?.uncoveredTypes ?? []) {
      gaps.set(type.slug, {
        battles: (gaps.get(type.slug)?.battles ?? 0) + 1,
        type,
      });
    }
  }

  const count = (state: MatchupState) =>
    fought.filter((entry) => entry.state === state).length;

  return {
    battles: fought.map(({ battle, members, state }) => ({
      battle,
      best: getBest(members),
      state,
    })),
    counts: {
      balanced: count("balanced"),
      challenging: count("challenging"),
      strong: count("strong"),
    },
    gaps: [...gaps.values()]
      .toSorted((left, right) => right.battles - left.battles)
      .slice(0, gapsShown),
    members: joins.map((member) => {
      const key = getPlanMemberKey(member.slot);
      const byRole: PlanBattleMember["byRole"] = {
        balanced: [],
        challenging: [],
        strong: [],
      };
      let fights = 0;

      for (const { battle, members } of fought) {
        const own = members.find(
          (reading) => reading.member.play_pokemon_id === key,
        );

        if (own) fights += 1;
        if (own?.role) byRole[own.role].push(battle);
      }

      return { ...member, byRole, fights };
    }),
  };
};

import { describe, expect, it } from "vitest";

import type { StoryMatchupBattle } from "@/modules/mainline/public-story-battles";

import { getPlanMemberKey, summarizePlanBattles } from "./plan-battle-summary";

type State = "balanced" | "challenging" | "strong";

/* One of yours in a battle, by its slot, its role and how its duels go. */
const reading = (slot: number, role: State, outcome: string) => ({
  bestHit: null,
  duels: [{ outcome }],
  lands: [],
  member: { play_pokemon_id: getPlanMemberKey(slot) },
  role,
});

const battle = (
  id: string,
  state: State | null,
  members: ReturnType<typeof reading>[],
  overrides: object = {},
) =>
  ({
    id,
    members,
    party: { pokemon: [] },
    playerSide: "own-team",
    reading: state ? { state, uncoveredTypes: [{ slug: "ice" }] } : null,
    versions: [],
    ...overrides,
  }) as unknown as StoryMatchupBattle;

const join = { at: 1, formId: 1, isSure: true, ways: [] };
const joins = [1, 2].map((slot) => ({
  join,
  slot,
  tooStrongAt: null,
  unplaced: null,
}));

describe("summarizePlanBattles", () => {
  it("counts each verdict, who is there and who does best", () => {
    const summary = summarizePlanBattles({
      battles: [
        battle("1", null, []),
        battle("2", "challenging", [reading(1, "challenging", "loses")]),
        battle("3", "balanced", [
          reading(1, "balanced", "close"),
          reading(2, "balanced", "wins"),
        ]),
        battle("4", "strong", [
          reading(1, "strong", "wins"),
          reading(2, "balanced", "wins"),
        ]),
      ],
      joins,
    });

    expect(summary.counts).toEqual({ balanced: 1, challenging: 1, strong: 1 });
    expect(summary.battles.map((entry) => entry.state)).toEqual([
      null,
      "challenging",
      "balanced",
      "strong",
    ]);
    /* Nobody does best where the only one there is At risk. */
    expect(summary.battles.map(({ best }) => best)).toEqual([null, null, 2, 1]);
    expect(summary.members.map(({ fights }) => fights)).toEqual([3, 2]);
    expect(
      summary.members.map(({ byRole }) =>
        [byRole.strong, byRole.balanced, byRole.challenging].map((there) =>
          there.map(({ id }) => id),
        ),
      ),
    ).toEqual([
      [["4"], ["3"], ["2"]],
      [[], ["3", "4"], []],
    ]);
  });

  it("asks for a type only in the battles that aren't Strong", () => {
    expect(
      summarizePlanBattles({
        battles: [
          battle("1", "challenging", []),
          battle("2", "balanced", []),
          battle("3", "strong", []),
        ],
        joins,
      }).gaps,
    ).toEqual([{ battles: 2, type: { slug: "ice" } }]);
  });

  it("counts a battle that depends on an open choice as its hardest version", () => {
    const version = (state: State) => ({
      members: [],
      reading: { state, uncoveredTypes: [] },
    });

    expect(
      summarizePlanBattles({
        battles: [
          battle("1", "strong", [], {
            versions: [version("strong"), version("challenging")],
          }),
        ],
        joins,
      }).counts,
    ).toEqual({ balanced: 0, challenging: 1, strong: 0 });
  });

  it("leaves out battles your own team doesn't fight, or without their team", () => {
    expect(
      summarizePlanBattles({
        battles: [
          battle("1", null, [], { playerSide: "loaned" }),
          battle("2", null, [], { party: null }),
        ],
        joins,
      }).battles,
    ).toEqual([]);
  });
});

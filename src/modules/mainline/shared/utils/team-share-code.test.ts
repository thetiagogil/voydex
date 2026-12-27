import { describe, expect, it } from "vitest";

import {
  decodeTeamShare,
  encodeTeamShare,
  findTeamShareCode,
  getTeamSharePath,
  type SharedTeamBuild,
  type SharedTeamSlot,
  type TeamShare,
} from "./team-share-code";

const pokemon = (
  formId: number,
  extra: Partial<SharedTeamSlot> = {},
): SharedTeamSlot => ({
  build: null,
  formId,
  moveIds: [null, null, null, null],
  nickname: null,
  ...extra,
});

/* The highest ids Voydex has, and beyond: the longest a code gets. */
const team: TeamShare = {
  gameId: 38,
  slots: [100, 2500, 47901, 90600, 102500, 1].map((formId) => pokemon(formId)),
};
const withMoves: TeamShare = {
  ...team,
  slots: team.slots.map((slot, index) =>
    pokemon(slot!.formId, { moveIds: [1, 919, 10033, index ? 85 : null] }),
  ),
};

const build: SharedTeamBuild = {
  abilityId: 310,
  ballItemId: 503,
  gender: "genderless",
  hasGigantamaxFactor: true,
  heldItemId: 503,
  isShiny: true,
  level: 100,
  natureId: 25,
  teraTypeId: 19,
};
const withBuilds: TeamShare = {
  ...withMoves,
  slots: withMoves.slots.map((slot) => slot && { ...slot, build }),
};

const roundTrip = (share: TeamShare) => decodeTeamShare(encodeTeamShare(share));

/* The same code with one byte changed. */
const toCode = (bytes: number[]) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const toBytes = (code: string) =>
  [...atob(code.replaceAll("-", "+").replaceAll("_", "/"))].map((character) =>
    character.charCodeAt(0),
  );

describe("team share codes", () => {
  it("keeps six Pokémon in 24 characters, 80 with moves and 150 with builds", () => {
    expect(roundTrip(team)).toEqual({ share: team, status: "ready" });
    expect(encodeTeamShare(team)).toHaveLength(24);
    expect(roundTrip(withMoves)).toEqual({ share: withMoves, status: "ready" });
    expect(encodeTeamShare(withMoves)).toHaveLength(80);
    expect(roundTrip(withBuilds)).toEqual({
      share: withBuilds,
      status: "ready",
    });
    expect(encodeTeamShare(withBuilds)).toHaveLength(150);
  });

  it("keeps open slots, single moves and nicknames in any script", () => {
    const share: TeamShare = {
      gameId: 1,
      slots: [
        null,
        pokemon(2500, { nickname: "Zé Faísca" }),
        null,
        pokemon(600, { moveIds: [null, 53, null, null], nickname: "ピカ⚡️🔥" }),
        pokemon(900),
        null,
      ],
    };

    expect(roundTrip(share)).toEqual({ share, status: "ready" });
  });

  it("keeps each part of a build on its own, and no empty build", () => {
    const empty: SharedTeamBuild = {
      abilityId: null,
      ballItemId: null,
      gender: null,
      hasGigantamaxFactor: false,
      heldItemId: null,
      isShiny: false,
      level: null,
      natureId: null,
      teraTypeId: null,
    };

    for (const key of Object.keys(build) as (keyof SharedTeamBuild)[]) {
      const share: TeamShare = {
        gameId: 1,
        slots: [
          pokemon(2500, { build: { ...empty, [key]: build[key] } }),
          pokemon(600),
          null,
          null,
          null,
          null,
        ],
      };

      expect(roundTrip(share)).toEqual({ share, status: "ready" });
    }

    expect(
      encodeTeamShare({ gameId: 1, slots: [pokemon(2500, { build: empty })] }),
    ).toBe(encodeTeamShare({ gameId: 1, slots: [pokemon(2500)] }));
  });

  it("cuts a nickname to what a Play holds, between letters", () => {
    const read = roundTrip({
      gameId: 1,
      slots: [pokemon(2500, { nickname: "🔥".repeat(120) })],
    });

    expect(read).toMatchObject({
      share: {
        slots: [{ nickname: "🔥".repeat(100) }, null, null, null, null, null],
      },
    });
  });

  /* A link sent once opens for ever: this code never changes. */
  it("still opens a version 1 link", () => {
    const code = encodeTeamShare(withBuilds);

    expect(code).toBe(
      "AfYmsAGSBOJLsdrD0WQZIAAIACHLzmIAAAAhy85iAqgAIcvOYgKoACHLzmICqAAhy85iAqgAIcvOYgKvJZibQfeD70_5LMTaD7wfen_JZibQfeD70_5LMTaD7wfen_JZibQfeD70_5LMTaD7wfen4A",
    );
    expect(
      decodeTeamShare(
        "AfYmsAGSBOJLsdrD0WQZIAAIACHLzmIAAAAhy85iAqgAIcvOYgKoACHLzmICqAAhy85iAqgAIcvOYgKvJZibQfeD70_5LMTaD7wfen_JZibQfeD70_5LMTaD7wfen_JZibQfeD70_5LMTaD7wfen4A",
      ),
    ).toEqual({
      share: withBuilds,
      status: "ready",
    });
  });

  it("catches a link cut at any point", () => {
    for (const share of [team, withMoves, withBuilds]) {
      const code = encodeTeamShare(share);

      for (let length = 0; length < code.length; length += 1) {
        expect(decodeTeamShare(code.slice(0, length)).status).toBe("broken");
      }
    }
  });

  it("catches a changed or lengthened link", () => {
    const bytes = toBytes(encodeTeamShare(withMoves));

    for (let index = 1; index < bytes.length; index += 1) {
      const changed = bytes.with(index, bytes[index] ^ 0b100);

      expect(decodeTeamShare(toCode(changed)).status).toBe("broken");
    }

    expect(decodeTeamShare(toCode([...bytes, 0])).status).toBe("broken");
  });

  it("tells a newer version from a broken one", () => {
    /* A later version's check starts from its own number: here 2 * 31 + 7. */
    expect(decodeTeamShare(toCode([2, 69, 7]))).toEqual({ status: "newer" });
    expect(decodeTeamShare(toCode([2, 70, 7]))).toEqual({ status: "broken" });
    expect(decodeTeamShare(toCode([0, 7, 7]))).toEqual({ status: "broken" });
    expect(decodeTeamShare("broken")).toEqual({ status: "broken" });
  });

  it("never throws on something else", () => {
    for (const text of ["", " ", "plan=eyJ2Ijoic3YifQ", "%%%", "é", "A"]) {
      expect(decodeTeamShare(text)).toEqual({ status: "broken" });
    }
  });

  it("holds no team without a Pokémon", () => {
    expect(roundTrip({ gameId: 1, slots: [] })).toEqual({ status: "broken" });
  });

  it("refuses an id the format can't hold instead of sending another", () => {
    expect(() =>
      encodeTeamShare({ gameId: 1, slots: [pokemon(2 ** 18)] }),
    ).toThrow(RangeError);
  });
});

describe("findTeamShareCode", () => {
  it("finds the code in a team link", () => {
    const code = encodeTeamShare(team);

    expect(getTeamSharePath(team)).toBe(`/team#${code}`);
    expect(findTeamShareCode(` https://voydex.test/team#${code}\n`)).toBe(code);
  });

  it("leaves other links alone", () => {
    expect(findTeamShareCode("https://voydex.test/team")).toBeNull();
    expect(
      findTeamShareCode("https://voydex.test/app/planner#plan=eyJ2Ijoic3YifQ"),
    ).toBeNull();
    expect(
      findTeamShareCode("/app/planner?version=scarlet&team=koraidon"),
    ).toBeNull();
  });
});

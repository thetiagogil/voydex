import { describe, expect, it } from "vitest";

import { getContinuePlay, getContinuePlays } from "./continue-play";

describe("getContinuePlays", () => {
  const play = (
    id: string,
    status_slug: string | null,
    updated_at = "2026-01-01T00:00:00Z",
    last_opened_at: string | null = null,
  ) => ({ id, last_opened_at, status_slug, updated_at });

  it("keeps the Plays still underway", () => {
    expect(
      getContinuePlays([
        play("a", "completed"),
        play("b", "playing"),
        play("c", "abandoned"),
        play("d", "paused"),
        play("e", "not_started"),
        play("f", null),
      ]).map(({ id }) => id),
    ).toEqual(["b", "d", "e", "f"]);
  });

  it("falls back to every Play when all are finished or dropped", () => {
    expect(
      getContinuePlays([play("a", "completed"), play("b", "abandoned")]).map(
        ({ id }) => id,
      ),
    ).toEqual(["a", "b"]);
  });

  it("puts first the Play opened or changed last, whichever is later", () => {
    expect(
      getContinuePlays([
        play("changed-late", "playing", "2026-03-01T00:00:00Z"),
        play(
          "opened-latest",
          "playing",
          "2026-01-01T00:00:00Z",
          "2026-04-01T00:00:00Z",
        ),
        play("never-opened", "playing", "2026-02-01T00:00:00Z"),
        play(
          "opened-then-changed",
          "playing",
          "2026-03-15T00:00:00Z",
          "2026-01-15T00:00:00Z",
        ),
        play(
          "opened-early",
          "playing",
          "2026-01-01T00:00:00Z",
          "2026-01-15T00:00:00Z",
        ),
      ]).map(({ id }) => id),
    ).toEqual([
      "opened-latest",
      "opened-then-changed",
      "changed-late",
      "never-opened",
      "opened-early",
    ]);
  });
});

describe("getContinuePlay", () => {
  const play = (
    play_id: string,
    status_slug: string,
    updated_at = "2026-01-01T00:00:00Z",
  ) => ({ last_opened_at: null, play_id, status_slug, updated_at });

  it("is the latest Play underway", () => {
    expect(
      getContinuePlay([
        play("done", "completed", "2026-05-01T00:00:00Z"),
        play("older", "playing", "2026-02-01T00:00:00Z"),
        play("newer", "paused", "2026-03-01T00:00:00Z"),
      ])?.play_id,
    ).toBe("newer");
  });

  it("is the Play asked for, a finished one too", () => {
    expect(
      getContinuePlay(
        [play("done", "completed"), play("going", "playing")],
        "done",
      )?.play_id,
    ).toBe("done");
  });

  it("falls back to the latest when the one asked for isn't yours", () => {
    expect(
      getContinuePlay([play("going", "playing")], "someone-else")?.play_id,
    ).toBe("going");
  });

  it("is null with no Play yet", () => {
    expect(getContinuePlay([])).toBeNull();
  });
});

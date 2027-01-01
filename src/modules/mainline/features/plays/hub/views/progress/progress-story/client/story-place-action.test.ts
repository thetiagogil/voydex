import { beforeEach, describe, expect, it, vi } from "vitest";

const playId = "7d4c8f0e-6a52-4f11-9a0b-1c2d3e4f5a6b";
const writes: string[] = [];
const state = { error: null as { message: string } | null };

vi.mock("@/platform/local-db/local-db-context", () => ({
  notifyLocalSave: vi.fn(),
}));
vi.mock("@/platform/local-db/local-claims", () => ({
  readLocalClaims: vi.fn(async () => ({
    data: { claims: { sub: "user-1" } },
  })),
}));
vi.mock("@/platform/local-db/open-local-db", () => ({
  getLocalQueryClient: vi.fn(async () => ({
    schema: () => ({
      from: (table: string) => {
        const builder: Record<string, unknown> & PromiseLike<unknown> = {
          then: (onFulfilled, onRejected) =>
            Promise.resolve({ data: null, error: state.error }).then(
              onFulfilled,
              onRejected,
            ),
        };

        builder.upsert = (values: unknown) => {
          writes.push(`upsert ${table} ${JSON.stringify(values)}`);

          return builder;
        };
        builder.delete = () => {
          writes.push(`delete ${table}`);

          return builder;
        };
        builder.eq = (column: string, value: unknown) => {
          writes.push(`where ${column} = ${String(value)}`);

          return builder;
        };
        builder.in = (column: string, values: unknown) => {
          writes.push(`where ${column} in ${JSON.stringify(values)}`);

          return builder;
        };

        return builder;
      },
    }),
  })),
}));

import { notifyLocalSave } from "@/platform/local-db/local-db-context";

import { setStoryPlacesPassed } from "./story-place-action";

beforeEach(() => {
  writes.length = 0;
  state.error = null;
  vi.mocked(notifyLocalSave).mockClear();
});

describe("setStoryPlacesPassed", () => {
  it("saves one row for each place, a place named twice once", async () => {
    const result = await setStoryPlacesPassed({
      passed: true,
      playId,
      stepIds: [1038, 1040, 1038],
    });

    expect(result.status).toBe("success");
    expect(writes).toEqual([
      `upsert mainline_play_roadmap_step_progress ${JSON.stringify([
        { play_id: playId, roadmap_step_id: 1038 },
        { play_id: playId, roadmap_step_id: 1040 },
      ])}`,
    ]);
    expect(notifyLocalSave).toHaveBeenCalledTimes(1);
  });

  it("takes off only the places named, in that Play", async () => {
    const result = await setStoryPlacesPassed({
      passed: false,
      playId,
      stepIds: [1041],
    });

    expect(result.status).toBe("success");
    expect(writes).toEqual([
      "delete mainline_play_roadmap_step_progress",
      `where play_id = ${playId}`,
      "where roadmap_step_id in [1041]",
    ]);
  });

  it("refuses a save with no place, and writes nothing", async () => {
    const result = await setStoryPlacesPassed({
      passed: true,
      playId,
      stepIds: [],
    });

    expect(result.status).toBe("error");
    expect(writes).toEqual([]);
    expect(notifyLocalSave).not.toHaveBeenCalled();
  });

  it("says what the database refused", async () => {
    state.error = { message: "Roadmap step 1044 is not a place" };

    const result = await setStoryPlacesPassed({
      passed: true,
      playId,
      stepIds: [1044],
    });

    expect(result).toEqual({
      message: "Roadmap step 1044 is not a place",
      status: "error",
    });
    expect(notifyLocalSave).not.toHaveBeenCalled();
  });
});

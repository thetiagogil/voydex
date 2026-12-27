import { describe, expect, it, vi } from "vitest";

import type { PlanSaveInput } from "@/modules/mainline/features/plans/planner/utils/plan-save-input";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import { savePlan } from "./save-plan-command";

type Result = { data: unknown; error: unknown };
type RpcCall = { args: Record<string, unknown>; name: string };

/*
 * A fake client: reference reads answer from `read` by table, and the one
 * RPC call is recorded and answered by `rpc`.
 */
const createFakeClient = ({
  read,
  rpc,
}: {
  read: (table: string) => Result;
  rpc: () => Result;
}) => {
  const rpcCalls: RpcCall[] = [];
  const from = (table: string) => {
    const builder: Record<string, unknown> & PromiseLike<Result> = {
      then: (onFulfilled, onRejected) =>
        Promise.resolve(read(table)).then(onFulfilled, onRejected),
    };

    for (const method of ["eq", "in", "maybeSingle", "order", "select"]) {
      builder[method] = () => builder;
    }

    return builder;
  };

  return {
    client: {
      schema: () => ({
        from,
        rpc: (name: string, args: Record<string, unknown>) => {
          rpcCalls.push({ args, name });
          return Promise.resolve(rpc());
        },
      }),
    } as unknown as ServerSupabaseClient,
    rpcCalls,
  };
};

let versionGroupReads = 0;

const readSwordShield = (table: string): Result => {
  if (table === "mainline_team_plan_summary") {
    return { data: { archived_at: null }, error: null };
  }

  if (table === "games") {
    return {
      data: [
        { id: 33, slug: "sword" },
        { id: 34, slug: "shield" },
      ],
      error: null,
    };
  }

  versionGroupReads += 1;

  return versionGroupReads % 2 === 1
    ? {
        data: {
          generation_id: 8,
          id: 20,
          name: "Sword and Shield",
          parent_version_group_id: null,
        },
        error: null,
      }
    : { data: [{ id: 21 }, { id: 22 }], error: null };
};

const baseInput: PlanSaveInput = {
  expansionVersionGroupIds: [],
  members: [],
  name: "Galar run",
  planId: null,
  versionGameSlug: null,
  versionGroupSlug: "sword-shield",
};

/* The game is already on the device. */
const noDownload = () => Promise.resolve();

describe("savePlan", () => {
  it("saves the whole Plan in one call, keeping only the group's expansions", async () => {
    const { client, rpcCalls } = createFakeClient({
      read: readSwordShield,
      rpc: () => ({
        data: [{ result_created: true, result_team_plan_id: "plan-new" }],
        error: null,
      }),
    });

    await expect(
      savePlan({
        ensureGame: noDownload,
        input: { ...baseInput, expansionVersionGroupIds: [21, 99] },
        supabase: client,
      }),
    ).resolves.toEqual({ created: true, planId: "plan-new" });

    expect(rpcCalls).toEqual([
      {
        args: {
          p_expansion_version_group_ids: [21],
          p_game_id: undefined,
          p_members: [],
          p_name: "Galar run",
          p_team_plan_id: undefined,
          p_version_group_id: 20,
        },
        name: "save_mainline_team_plan",
      },
    ]);
  });

  it("saves a Plan for one version under its game, and refuses another game's version", async () => {
    const { client, rpcCalls } = createFakeClient({
      read: readSwordShield,
      rpc: () => ({
        data: [{ result_created: true, result_team_plan_id: "plan-new" }],
        error: null,
      }),
    });

    await savePlan({
      ensureGame: noDownload,
      input: { ...baseInput, versionGameSlug: "shield" },
      supabase: client,
    });

    expect(rpcCalls[0].args.p_game_id).toBe(34);

    await expect(
      savePlan({
        ensureGame: noDownload,
        input: { ...baseInput, versionGameSlug: "sun" },
        supabase: client,
      }),
    ).rejects.toThrow("Pick a version of this game for the Plan.");
    expect(rpcCalls).toHaveLength(1);
  });

  it("refuses to change an archived Plan, before writing anything", async () => {
    const { client, rpcCalls } = createFakeClient({
      read: (table) =>
        table === "mainline_team_plan_summary"
          ? { data: { archived_at: "2026-11-01T10:00:00Z" }, error: null }
          : readSwordShield(table),
      rpc: () => ({ data: null, error: null }),
    });

    await expect(
      savePlan({
        ensureGame: noDownload,
        input: { ...baseInput, planId: "plan-1" },
        supabase: client,
      }),
    ).rejects.toThrow("Restore this Plan to change it.");
    expect(rpcCalls).toEqual([]);
  });

  it("says why the database refused, in the Planner's words", async () => {
    const refuse = (code: string, message: string) =>
      createFakeClient({
        read: readSwordShield,
        rpc: () => ({ data: null, error: { code, message } }),
      }).client;
    const input = { ...baseInput, planId: "plan-1" };

    await expect(
      savePlan({
        ensureGame: noDownload,
        input,
        supabase: refuse("55000", "A Play follows team plan plan-1"),
      }),
    ).rejects.toThrow("A Play follows this Plan, so its game stays the same.");
    await expect(
      savePlan({
        ensureGame: noDownload,
        input,
        supabase: refuse("23503", "Unknown or unavailable team_plan_id plan-1"),
      }),
    ).rejects.toThrow("That Plan isn't one of yours.");
    await expect(
      savePlan({
        ensureGame: noDownload,
        input,
        supabase: refuse("XX000", "boom"),
      }),
    ).rejects.toThrow("Unable to save the Plan right now.");
  });

  it("makes sure the game is on the device before checking its Pokémon", async () => {
    const { client, rpcCalls } = createFakeClient({
      read: readSwordShield,
      rpc: () => ({ data: null, error: null }),
    });
    const ensureGame = vi.fn(() =>
      Promise.reject(
        new Error("You're offline. Connect once to download this game."),
      ),
    );

    await expect(
      savePlan({
        ensureGame,
        input: {
          ...baseInput,
          members: [
            {
              abilityId: null,
              formId: 1,
              gender: null,
              heldItemId: null,
              moveIds: [null, null, null, null],
              natureId: null,
              notes: null,
              slot: 1,
              speciesId: 1,
            },
          ],
        },
        supabase: client,
      }),
    ).rejects.toThrow("You're offline.");
    expect(ensureGame).toHaveBeenCalledExactlyOnceWith(20);
    expect(rpcCalls).toEqual([]);
  });
});

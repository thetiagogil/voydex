import { describe, expect, it, vi } from "vitest";

import {
  deleteAccountOnline,
  wasAccountDeleted,
} from "@/platform/local-db/account-deletion";
import type { BrowserSupabaseClient } from "@/platform/supabase/browser-client";

const userId = "user-1";

/*
 * Supabase with these files in the account's folder: the function deletes
 * the account only once the folder is empty, as the real one does.
 */
const createSupabase = (
  names: string[],
  { rpcError = null as { code: string } | null, uploadsMeanwhile = 0 } = {},
) => {
  const calls: string[] = [];
  let files = [...names];
  let uploads = uploadsMeanwhile;
  const supabase = {
    rpc: vi.fn(async (name: string) => {
      calls.push(name);

      return rpcError
        ? { data: null, error: rpcError }
        : { data: files.length === 0, error: null };
    }),
    storage: {
      from: () => ({
        list: async (folder: string) => ({
          data: folder === userId ? files.map((name) => ({ name })) : [],
          error: null,
        }),
        remove: async (paths: string[]) => {
          calls.push(...paths);
          files = files.filter((name) => !paths.includes(`${userId}/${name}`));

          if (uploads > 0) {
            uploads -= 1;
            files.push(`late-${uploads}`);
          }

          return { data: [], error: null };
        },
      }),
    },
  } as unknown as BrowserSupabaseClient;

  return { calls, supabase };
};

describe("deleteAccountOnline", () => {
  it("clears the backup files, then deletes the account", async () => {
    const { calls, supabase } = createSupabase(["a", "b"]);

    await deleteAccountOnline(supabase, { userId });

    expect(calls).toEqual([
      "delete_account",
      "user-1/a",
      "user-1/b",
      "delete_account",
    ]);
  });

  it("deletes an account with no backups in one go", async () => {
    const { calls, supabase } = createSupabase([]);

    await deleteAccountOnline(supabase, { userId });

    expect(calls).toEqual(["delete_account"]);
  });

  it("touches no backup when the account can't be deleted", async () => {
    const { calls, supabase } = createSupabase(["a"], {
      rpcError: { code: "PGRST202" },
    });

    await expect(deleteAccountOnline(supabase, { userId })).rejects.toThrow(
      "Your account wasn't deleted",
    );
    expect(calls).toEqual(["delete_account"]);
  });

  it("clears a file another device uploads meanwhile", async () => {
    const { calls, supabase } = createSupabase(["a"], { uploadsMeanwhile: 1 });

    await deleteAccountOnline(supabase, { userId });

    expect(calls).toContain("user-1/late-0");
  });

  it("gives up rather than go round for ever", async () => {
    const { supabase } = createSupabase(["a"], { uploadsMeanwhile: 99 });

    await expect(deleteAccountOnline(supabase, { userId })).rejects.toThrow(
      "Your account wasn't deleted",
    );
  });
});

describe("wasAccountDeleted", () => {
  const answering = (answer: { data: unknown; error: unknown }) =>
    ({ rpc: async () => answer }) as unknown as BrowserSupabaseClient;

  it("is a yes only when the account was deleted", async () => {
    expect(
      await wasAccountDeleted(answering({ data: true, error: null }), {
        userId,
      }),
    ).toBe(true);
    expect(
      await wasAccountDeleted(answering({ data: false, error: null }), {
        userId,
      }),
    ).toBe(false);
  });

  it("is a no when nobody answers, so no Play is cleared on a guess", async () => {
    expect(
      await wasAccountDeleted(
        answering({ data: null, error: { code: "PGRST202" } }),
        { userId },
      ),
    ).toBe(false);
  });
});

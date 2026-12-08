import { describe, expect, it, vi } from "vitest";

import {
  getWayOut,
  signOutOfAccount,
} from "@/features/app-shell/client/sign-out";

describe("signOutOfAccount", () => {
  it("signs out everywhere when the network answers", async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null });

    await signOutOfAccount({ signOut });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith();
  });

  it("still signs this browser out when signing out everywhere fails", async () => {
    const signOut = vi
      .fn()
      .mockResolvedValueOnce({ error: new Error("Failed to fetch") })
      .mockResolvedValueOnce({ error: null });

    await signOutOfAccount({ signOut });

    expect(signOut).toHaveBeenNthCalledWith(2, { scope: "local" });
  });
});

describe("getWayOut", () => {
  it("is Log out once you're logged in, and Leave the app before that", () => {
    expect(getWayOut(true).title).toBe("Log out");
    expect(getWayOut(false).title).toBe("Leave the app");
  });

  it("says what happens to your Plays either way", () => {
    expect(getWayOut(true).description).toBe("Your Plays are backed up first");
    expect(getWayOut(false).description).toBe("Your Plays stay on this device");
  });
});

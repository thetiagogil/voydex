import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteAccountAction } from "@/features/settings/client/account-changes";
import { LocalDbError } from "@/platform/local-db/local-db";

const auth = {
  getSession: vi.fn(),
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
};
const deleteAccountAndLeave = vi.fn();

vi.mock("@/platform/supabase/browser-client", () => ({
  getBrowserSupabaseClient: () => ({ auth }),
}));
vi.mock("@/platform/local-db/account-runner", () => ({
  deleteAccountAndLeave: (...args: unknown[]) => deleteAccountAndLeave(...args),
}));

const submit = (password: string) => {
  const formData = new FormData();

  formData.set("password", password);

  return deleteAccountAction({ message: null, status: "idle" }, formData);
};

describe("deleteAccountAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth.getSession.mockResolvedValue({
      data: { session: { user: { email: "sam@example.com", id: "user-1" } } },
    });
    auth.getUser.mockResolvedValue({ error: null });
    auth.signInWithPassword.mockResolvedValue({ error: null });
  });

  it("deletes the account once the password is right", async () => {
    expect(await submit("123456")).toEqual({
      message: "Your account is deleted",
      status: "success",
    });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: "sam@example.com",
      password: "123456",
    });
    expect(deleteAccountAndLeave).toHaveBeenCalledWith(
      "user-1",
      expect.any(Function),
    );
  });

  it("deletes nothing with the wrong password", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials" },
    });

    expect(await submit("nope")).toEqual({
      message: "That's not your password. Try again.",
      status: "error",
    });
    expect(deleteAccountAndLeave).not.toHaveBeenCalled();
  });

  it("finishes the job when an earlier try already deleted the account", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials" },
    });
    auth.getUser.mockResolvedValue({ error: { code: "user_not_found" } });

    expect((await submit("123456")).status).toBe("success");
    expect(deleteAccountAndLeave).toHaveBeenCalledOnce();
  });

  it("asks for a password, and says why the account wasn't deleted", async () => {
    expect((await submit("")).status).toBe("error");
    expect(auth.signInWithPassword).not.toHaveBeenCalled();

    deleteAccountAndLeave.mockRejectedValue(
      new LocalDbError("Your account wasn't deleted."),
    );
    expect(await submit("123456")).toEqual({
      message: "Your account wasn't deleted.",
      status: "error",
    });
  });
});

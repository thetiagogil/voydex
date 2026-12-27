import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { shareTeam } from "./send-team-link";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const team = {
  gameId: 1,
  slots: [{ build: null, formId: 600, moveIds: [], nickname: null }],
};
const link = expect.stringMatching(/^https:\/\/voydex\.test\/team#[\w-]+$/);
const writeText = vi.fn();
const share = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  writeText.mockResolvedValue(undefined);
  share.mockResolvedValue(undefined);
  vi.stubGlobal("window", { location: { origin: "https://voydex.test" } });
  vi.stubGlobal("navigator", { clipboard: { writeText }, share });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shareTeam", () => {
  it("copies on a computer and opens the share sheet on a phone", async () => {
    await shareTeam(team, false);
    expect(writeText).toHaveBeenCalledWith(link);
    expect(toast.success).toHaveBeenCalledWith("Link copied");
    expect(share).not.toHaveBeenCalled();

    writeText.mockClear();
    await shareTeam(team, true);
    expect(share).toHaveBeenCalledWith({ title: "Voydex team", url: link });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies when the sheet fails, not when it is closed", async () => {
    share.mockRejectedValue(new DOMException("Closed", "AbortError"));
    await shareTeam(team, true);
    expect(writeText).not.toHaveBeenCalled();

    share.mockRejectedValue(new Error("No sheet"));
    await shareTeam(team, true);
    expect(writeText).toHaveBeenCalledWith(link);
  });

  it("says when the browser refuses to copy", async () => {
    writeText.mockRejectedValue(new Error("Denied"));
    await shareTeam(team, false);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});

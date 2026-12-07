import { describe, expect, it } from "vitest";

import { getPlayTeamMemberDetail } from "./play-team-member-display";

describe("getPlayTeamMemberDetail", () => {
  it("gives the level alone, 0 kept, nothing without one", () => {
    expect(getPlayTeamMemberDetail({ level: 48 })).toBe("Lv. 48");
    expect(getPlayTeamMemberDetail({ level: 0 })).toBe("Lv. 0");
    expect(getPlayTeamMemberDetail({ level: null })).toBeNull();
  });
});

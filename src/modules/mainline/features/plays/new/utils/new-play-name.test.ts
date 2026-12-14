import { describe, expect, it } from "vitest";

import { getNewPlayName, keepTypedPlayName } from "./new-play-name";

describe("getNewPlayName", () => {
  it("fills in the picked game's default until you type", () => {
    expect(getNewPlayName(null, "Blue")).toBe("Blue Journey");
    expect(getNewPlayName(null, "Ruby")).toBe("Ruby Journey");
  });

  it("holds what you typed, an emptied field too", () => {
    expect(getNewPlayName("Kanto Nuzlocke", "Blue")).toBe("Kanto Nuzlocke");
    expect(getNewPlayName("", "Blue")).toBe("");
  });

  it("is empty before a game is picked", () => {
    expect(getNewPlayName(null, undefined)).toBe("");
  });
});

describe("keepTypedPlayName", () => {
  it("keeps a name of your own when the game changes", () => {
    expect(keepTypedPlayName("Kanto Nuzlocke", "Blue")).toBe("Kanto Nuzlocke");
    expect(keepTypedPlayName("Blue Journey 2", "Blue")).toBe("Blue Journey 2");
    /* Another game's default is a name you chose. */
    expect(keepTypedPlayName("Red Journey", "Blue")).toBe("Red Journey");
  });

  it("lets a name you never typed follow the new game", () => {
    expect(keepTypedPlayName(null, "Blue")).toBeNull();
    expect(keepTypedPlayName(null, undefined)).toBeNull();
  });

  it("lets an emptied field follow the new game", () => {
    expect(keepTypedPlayName("", "Blue")).toBeNull();
    expect(keepTypedPlayName("   ", "Blue")).toBeNull();
  });

  it("lets a name typed back to the old game's default follow the new game", () => {
    expect(keepTypedPlayName("Blue Journey", "Blue")).toBeNull();
    expect(keepTypedPlayName(" Blue Journey ", "Blue")).toBeNull();
  });
});

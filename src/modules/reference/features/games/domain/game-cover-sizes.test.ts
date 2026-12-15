import { describe, expect, it } from "vitest";

import { getGameCoverPixelSize } from "./game-cover-sizes";
import { pokemonGameSlugs } from "./game-slugs";

describe("getGameCoverPixelSize", () => {
  it("knows every game's cover, so none grows into place as it loads", () => {
    expect(
      pokemonGameSlugs.filter((slug) => !getGameCoverPixelSize(slug)),
    ).toEqual([]);
  });

  it("gives each platform's box its own shape", () => {
    expect(getGameCoverPixelSize("red")).toEqual({ height: 720, width: 720 });
    expect(getGameCoverPixelSize("heartgold")).toEqual({
      height: 657,
      width: 720,
    });
    expect(getGameCoverPixelSize("sword")).toEqual({
      height: 1170,
      width: 720,
    });
  });

  it("knows nothing of a game without a stored cover", () => {
    expect(getGameCoverPixelSize("virtual-boy")).toBeNull();
    expect(getGameCoverPixelSize(undefined)).toBeNull();
    expect(getGameCoverPixelSize("constructor")).toBeNull();
  });
});

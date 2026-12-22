import { describe, expect, it } from "vitest";

import {
  readAddress,
  toFamilyHref,
  toFrameHref,
  toPieceHref,
} from "./gallery-address";

const read = (href: string) =>
  readAddress(new URL(href, "http://x").searchParams);

describe("gallery address", () => {
  it("opens a family on the pieces to use first", () => {
    expect(toFamilyHref("fields")).toBe("/gallery?family=fields");
    expect(toFamilyHref("fields", "first")).toBe("/gallery?family=fields");
    expect(read(toFamilyHref("fields", "special"))).toMatchObject({
      family: "fields",
      level: "special",
      piece: null,
    });
  });

  it("opens one piece", () => {
    expect(read(toPieceHref("button"))).toMatchObject({
      family: null,
      piece: "button",
    });
  });

  it("carries a look's name whole to the phone window", () => {
    const look = "tile & tile-link, 100% wide";

    expect(read(toFrameHref("tile", look))).toMatchObject({
      frame: "tile",
      look,
    });
    expect(read(toFrameHref("tile")).look).toBeUndefined();
  });
});

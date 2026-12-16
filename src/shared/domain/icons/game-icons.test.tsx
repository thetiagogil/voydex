import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/domain/icons/app-icons";
import * as gameIcons from "@/shared/domain/icons/game-icons";

const drawn = new Set<unknown>(Object.values(gameIcons));

/*
 * The game ideas Voydex draws its own shape for (#537): a stock icon must
 * not come back for any of them.
 */
const gameIdeas = {
  "product.battle": appIcons.product.battle,
  "product.evolved": appIcons.product.evolved,
  "product.gift": appIcons.product.gift,
  "product.heldItem": appIcons.product.heldItem,
  "product.level": appIcons.product.level,
  "product.location": appIcons.product.location,
  "product.shiny": appIcons.product.shiny,
  ...Object.fromEntries(
    Object.entries(appIcons.moves).map(([key, icon]) => [`moves.${key}`, icon]),
  ),
  ...Object.fromEntries(
    (
      [
        "cave",
        "fossil",
        "hideout",
        "house",
        "lab",
        "league",
        "legend",
        "mansion",
        "route",
        "safari",
        "ship",
        "tower",
        "town",
      ] as const
    ).map((key) => [`places.${key}`, appIcons.places[key]]),
  ),
};

describe("Voydex's own icons", () => {
  it.each(Object.entries(gameIdeas))("draws %s itself", (_, icon) => {
    expect(drawn.has(icon)).toBe(true);
  });

  it("cuts a shape's details out of it, with its own mask each time", () => {
    const markup = renderToStaticMarkup(
      <>
        <gameIcons.LevelIcon />
        <gameIcons.LevelIcon />
      </>,
    );
    const ids = [...markup.matchAll(/<mask id="([^"]+)"/g)].map(
      (match) => match[1],
    );

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(markup).toContain(`mask="url(#${ids[0]})"`);
  });

  it("draws in the current colour at the icon's size, a move kind wider", () => {
    const square = renderToStaticMarkup(<gameIcons.ShinyIcon size={16} />);
    const wide = renderToStaticMarkup(<gameIcons.PhysicalMoveIcon size={20} />);

    expect(square).toContain('width="16" height="16"');
    expect(square).toContain('fill="currentColor"');
    expect(wide).toContain('viewBox="0 0 26 20"');
    expect(wide).not.toMatch(/<svg[^>]* width=/);
  });
});

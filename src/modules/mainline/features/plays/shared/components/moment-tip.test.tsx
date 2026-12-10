import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/domain/icons/app-icons";

import { getMomentTipTint, MomentTip } from "./moment-tip";

describe("getMomentTipTint", () => {
  it("takes a badge's type, a Pokémon's first type, else the blue", () => {
    expect(
      getMomentTipTint({ imageUrl: null, kind: "badge", type: "rock" }),
    ).toBe("var(--type-rock)");
    expect(
      getMomentTipTint({
        imageUrl: "/bulbasaur.png",
        kind: "pokemon",
        name: "Bulbasaur",
        typeSlugs: ["grass", "poison"],
      }),
    ).toBe("var(--type-grass)");
    expect(
      getMomentTipTint({ icon: appIcons.actions.edit, kind: "note" }),
    ).toBeNull();
    expect(getMomentTipTint()).toBeNull();
  });
});

describe("MomentTip", () => {
  it("heads the text with what happened, a paragraph for each line", () => {
    const markup = renderToStaticMarkup(
      <MomentTip
        description={"Bring Potions.\n\n  Buy Poké Balls in Viridian.  "}
        headline="“Grinding before Brock”"
        medallion={{ icon: appIcons.actions.edit, kind: "note" }}
      />,
    );

    expect(markup).toContain("“Grinding before Brock”");
    expect(markup.match(/<p /g)).toHaveLength(2);
    expect(markup).toContain(">Bring Potions.<");
    expect(markup).toContain(">Buy Poké Balls in Viridian.<");
    expect(markup.indexOf("Grinding")).toBeLessThan(
      markup.indexOf("Bring Potions."),
    );
  });
});

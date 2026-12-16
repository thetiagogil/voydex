import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/domain/icons/app-icons";

import { getMomentTipTint, MilestoneMomentTip, MomentTip } from "./moment-tip";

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
  it("holds only the text, a paragraph for each line, never what happened", () => {
    const markup = renderToStaticMarkup(
      <MomentTip
        description={"Bring Potions.\n\n  Buy Poké Balls in Viridian.  "}
        medallion={{ icon: appIcons.actions.edit, kind: "note" }}
      />,
    );

    expect(markup.match(/<p /g)).toHaveLength(2);
    expect(markup).toContain(">Bring Potions.<");
    expect(markup).toContain(">Buy Poké Balls in Viridian.<");
    expect(markup).not.toContain('data-slot="tip-head"');
  });
});

describe("MilestoneMomentTip", () => {
  const facts = {
    badgeName: "Boulder Badge",
    choice: null,
    historyTitle: null,
    gameText: "Beat Brock and his Rock types at Pewter Gym.",
    kind: "Gym",
    name: "Boulder Badge",
    note: "Bulbasaur did it all.",
    opponents: [
      {
        name: "Brock",
        pokemon: null,
        portraitUrl: "/brock.webp",
        role: "gym-leader",
        typeSlug: "rock" as const,
      },
    ],
    place: "Pewter Gym",
    slug: "boulder-badge",
    team: [],
    typeSlug: "gym",
  };
  const badge = {
    imageUrl: null,
    kind: "badge" as const,
    type: "rock" as const,
  };

  it("heads with what you did, its kind and place, then shows the rest", () => {
    const markup = renderToStaticMarkup(
      <MilestoneMomentTip
        facts={facts}
        medallion={badge}
        title="Earned the Boulder Badge"
      />,
    );

    expect(markup).toContain(">Earned the Boulder Badge<");
    expect(markup).toContain(">Gym<");
    expect(markup).toContain(">Pewter Gym<");
    expect(markup).toContain(">Battled<");
    expect(markup).toContain(">Brock<");
    expect(markup).toContain(">Bulbasaur did it all.<");
    /* The title already says the badge. */
    expect(markup).not.toContain(">Earned<");
    /* The game's own words come last. */
    expect(markup.indexOf("Bulbasaur did it all.")).toBeLessThan(
      markup.indexOf("Beat Brock and his Rock types"),
    );
  });

  it("leaves out who you met when the title names them alone", () => {
    const markup = renderToStaticMarkup(
      <MilestoneMomentTip
        facts={{ ...facts, badgeName: null, note: null }}
        medallion={badge}
        title="Beat Brock"
      />,
    );

    expect(markup).not.toContain(">Battled<");
  });

  it("names each one you battled once, and N only where the title says N", () => {
    const [brock] = facts.opponents;
    const hop = { ...brock, name: "Hop", portraitUrl: "/hop.webp" };
    const twice = renderToStaticMarkup(
      <MilestoneMomentTip
        facts={{ ...facts, opponents: [hop, hop, brock] }}
        medallion={badge}
        title="Earned the Boulder Badge"
      />,
    );
    const n = renderToStaticMarkup(
      <MilestoneMomentTip
        facts={{ ...facts, opponents: [{ ...brock, name: "N" }] }}
        medallion={badge}
        title="Dragonspiral Tower"
      />,
    );

    expect(twice.match(/>Hop</g)).toHaveLength(1);
    expect(n).toContain(">Battled<");
  });
});

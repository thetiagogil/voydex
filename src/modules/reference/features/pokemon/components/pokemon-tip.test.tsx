import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TipCard } from "@/shared/components/tips/tip-parts";

import { PokemonAvatar } from "./pokemon-avatar";
import { PokemonTip, PokemonTipCard } from "./pokemon-tip";

const charizard = {
  detail: "#006",
  imageUrl: "/art/charizard.png",
  name: "Charizard",
  typeSlugs: ["fire", "flying"],
};

describe("PokemonTipCard", () => {
  it("shows every type the Pokémon has, the first tinting the card", () => {
    const markup = renderToStaticMarkup(<PokemonTipCard pokemon={charizard} />);

    expect(markup).toContain("data-pokemon-tip");
    expect(markup).toContain("#006");
    expect(markup).toContain("--t:var(--type-fire)");
    expect(markup).not.toContain('data-slot="tip-body"');
    expect(markup.match(/data-type-chip/g)).toHaveLength(2);
    expect(markup.indexOf(">fire<")).toBeLessThan(markup.indexOf(">flying<"));
  });

  it("puts its picture first, on white, and its name after", () => {
    const markup = renderToStaticMarkup(<PokemonTipCard pokemon={charizard} />);
    const head = markup.slice(markup.indexOf('data-slot="tip-head"'));

    expect(head).toMatch(/^[^>]*><span[^>]*class="[^"]*bg-surface[^"]*size-16/);
    expect(head.indexOf("charizard.png")).toBeLessThan(
      head.indexOf("Charizard <"),
    );
  });

  it("writes its number quiet beside the name, in ink-tint for the frame", () => {
    const markup = renderToStaticMarkup(<PokemonTipCard pokemon={charizard} />);

    expect(markup).toMatch(/class="text-ink-tint[^"]*">#006</);
    expect(markup).not.toContain("text-ink-2");
  });

  it("leaves out unknown types and is the app's blue with none", () => {
    const markup = renderToStaticMarkup(
      <PokemonTipCard
        pokemon={{ ...charizard, typeSlugs: [null, "shadow", undefined] }}
      />,
    );

    expect(markup).not.toContain("data-type-chip");
    expect(markup).not.toContain("data-tint");
  });
});

describe("PokemonTip", () => {
  it("makes what it wraps open the Pokémon's tip", () => {
    const markup = renderToStaticMarkup(
      <PokemonTip pokemon={charizard} trigger={<a href="/x">Charizard</a>} />,
    );

    expect(markup).toMatch(
      /^<a href="\/x"[^>]* data-slot="tooltip-trigger">Charizard<\/a>$/,
    );
  });

  it("leaves it alone without a name", () => {
    expect(
      renderToStaticMarkup(
        <PokemonTip
          pokemon={{ ...charizard, name: "" }}
          trigger={<span>art</span>}
        />,
      ),
    ).toBe("<span>art</span>");
  });

  it("opens no tip inside another tip's card", () => {
    const markup = renderToStaticMarkup(
      <TipCard>
        <PokemonAvatar
          imageUrl="/art/charizard.png"
          name="Charizard"
          typeSlugs={["fire"]}
        />
      </TipCard>,
    );

    expect(markup).not.toContain("tooltip-trigger");
  });

  it("opens one tip, not one inside another, where a card already has it", () => {
    const markup = renderToStaticMarkup(
      <PokemonTip
        pokemon={charizard}
        trigger={
          <a href="/x">
            <PokemonAvatar
              decorative
              imageUrl="/art/charizard.png"
              name="Charizard"
              typeSlugs={["fire"]}
            />
          </a>
        }
      />,
    );

    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(1);
    expect(markup).toMatch(/^<a href="\/x"[^>]* data-slot="tooltip-trigger">/);
  });
});

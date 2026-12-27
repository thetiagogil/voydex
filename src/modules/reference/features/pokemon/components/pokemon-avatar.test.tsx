import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonAvatar, PokemonAvatarTile } from "./pokemon-avatar";

const render = (props: Partial<Parameters<typeof PokemonAvatar>[0]>) =>
  renderToStaticMarkup(
    <PokemonAvatar
      imageUrl="/art/typhlosion.png"
      name="Comet"
      typeSlugs={["fire"]}
      {...props}
    />,
  );

describe("PokemonAvatar", () => {
  it("opens a tip under the pointer, and names itself", () => {
    const markup = render({});

    expect(markup).toContain('data-slot="tooltip-trigger"');
    expect(markup).toContain('alt="Comet"');
    expect(markup).not.toContain("title=");
  });

  it("still opens its tip where the words beside it name it", () => {
    const markup = render({ decorative: true });

    expect(markup).toContain('data-slot="tooltip-trigger"');
    expect(markup).toContain('alt=""');
  });

  it("wears a colour given to it in place of its type's", () => {
    expect(render({})).not.toContain("--side-yours");
    expect(render({ colour: "var(--side-yours)" })).toContain(
      "--t:var(--side-yours)",
    );
  });

  it("has no tip without a name: there is nothing to say", () => {
    expect(render({ name: "" })).not.toContain("tooltip-trigger");
  });

  it("has no Pokémon tip for a trainer's portrait", () => {
    const markup = render({ art: "portrait", name: "Brock" });

    expect(markup).not.toContain("tooltip-trigger");
    expect(markup).toContain("object-cover");
  });

  it("wears its first type's tint, and the neutral one for a type it doesn't know", () => {
    expect(render({ typeSlugs: ["fire", "flying"] })).toContain(
      "--t:var(--type-fire)",
    );
    expect(render({ typeSlugs: ["shadow"] })).toContain("--t:var(--mute)");
    expect(render({ typeSlugs: [] })).toContain("--t:var(--mute)");
  });

  it("wears the tint it is given where it stands on someone else's colour", () => {
    const markup = render({ tint: "rock", typeSlugs: [] });

    expect(markup).toContain("--t:var(--type-rock)");
    expect(markup).not.toContain("--t:var(--type-fire)");
  });

  it("opens no tip of its own where another covers it, and says why", () => {
    const markup = render({ noTip: "covered" });

    expect(markup).not.toContain("tooltip-trigger");
    expect(markup).toContain('data-no-pokemon-tip="covered"');
  });

  it("leaves its disc out with no ground, but keeps one for a stand-in", () => {
    expect(render({})).toContain("type-tint");

    const bare = render({ ground: "none", noTip: "covered" });

    expect(bare).not.toContain("type-tint");
    expect(bare).not.toContain("rounded-full");
    expect(
      render({ ground: "none", imageUrl: null, noTip: "covered" }),
    ).toContain("rounded-full");
  });
});

describe("PokemonAvatarTile", () => {
  it("is read by its nickname and tips as its species", () => {
    const markup = renderToStaticMarkup(
      <PokemonAvatarTile
        imageUrl="/art/typhlosion.png"
        level={48}
        name="Comet"
        onClick={() => {}}
        tipName="Typhlosion"
        typeSlugs={["fire"]}
      />,
    );

    /* The button is the trigger, so a keyboard opens the tip too. */
    expect(markup).toMatch(/<button [^>]*data-slot="tooltip-trigger"/);
    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(1);
    expect(markup).toContain('<span class="sr-only">Comet </span>');
    expect(markup).toContain("Lv. 48");
  });

  it("can be switched off where a press does nothing", () => {
    const render = (disabled?: boolean) =>
      renderToStaticMarkup(
        <PokemonAvatarTile
          disabled={disabled}
          imageUrl={null}
          level={5}
          name="Add Quaxly"
          onClick={() => {}}
          typeSlugs={["water"]}
        />,
      );

    expect(render(true)).toMatch(/<button [^>]*disabled=""/);
    expect(render()).not.toContain('disabled=""');
  });
});

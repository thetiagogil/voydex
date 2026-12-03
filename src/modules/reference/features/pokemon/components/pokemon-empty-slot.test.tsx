import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  collectorCardNarrowClassNames,
  collectorCardSizeClassNames,
} from "./pokemon-collector-card";
import { PokemonEmptySlot } from "./pokemon-empty-slot";

const render = (props: Partial<Parameters<typeof PokemonEmptySlot>[0]> = {}) =>
  renderToStaticMarkup(<PokemonEmptySlot label="Empty slot 3" {...props} />);

describe("PokemonEmptySlot", () => {
  it("is a picture named by its slot, saying Open slot", () => {
    const html = render();

    expect(html).toMatch(/^<div role="img" aria-label="Empty slot 3"/);
    expect(html).toContain("Open slot");
    expect(html).toContain("empty-slot");
  });

  it("is a link named by its words with `href`", () => {
    const html = render({ href: "/app/add", text: "Add Pokémon" });

    expect(html).toMatch(/^<a [^>]*href="\/app\/add"/);
    expect(html).not.toContain("aria-label");
    expect(html).toContain("Add Pokémon");
  });

  it("keeps the unseen parts that size it out of what is read", () => {
    expect(render()).toMatch(/<span aria-hidden="true" class="invisible/);
  });

  it.each(["lg", "md", "sm"] as const)(
    "carries the %s card's own window, name and types line, so it stands as tall",
    (size) => {
      const html = render({ size });

      for (const className of Object.values(
        collectorCardSizeClassNames[size],
      )) {
        expect(html).toContain(className);
      }
    },
  );

  it("steps down with a narrow card: its padding stands for the card's band and panel edge, and its name line follows", () => {
    const html = render();

    /* 8px, as the band's 6px and the panel's 2px, then 6px and 4px with the band. */
    expect(html).toContain(
      `invisible block p-2 ${collectorCardNarrowClassNames.slot}`,
    );
    expect(collectorCardNarrowClassNames).toMatchObject({
      band: "@max-[6.25rem]/collector:p-1 @max-[5.5rem]/collector:p-0.5",
      slot: "@max-[6.25rem]/collector:p-1.5 @max-[5.5rem]/collector:p-1",
    });
    expect(html).toContain(collectorCardNarrowClassNames.name);
  });

  it("is a button named by its words with `onClick`", () => {
    const html = render({ onClick: () => {}, ring: true, text: "Add Pokémon" });

    expect(html).toMatch(/^<button type="button"/);
    expect(html).not.toContain("aria-label");
    expect(html).toContain("Add Pokémon");
  });

  it("leaves out the types line beside cards that show none", () => {
    const html = render({ showTypes: false, size: "sm" });
    const { art, typesLine } = collectorCardSizeClassNames.sm;

    expect(html).toContain(art);
    expect(html).not.toContain(`mt-1.5 block ${typesLine}`);
    expect(render({ size: "sm" })).toContain(`mt-1.5 block ${typesLine}`);
  });

  it("is a container that steps with its cards, at the card's frame width", () => {
    const html = render();

    expect(html).toContain("@container/collector");
    /* 2px of dashes and 4px of padding: the card's 6px frame. */
    expect(html).toMatch(/(?:^|\s)p-1(?:\s|")/);
  });

  it("rings the slot a dragged Pokémon would land on", () => {
    expect(render()).not.toContain("ring-calm");
    expect(render({ target: true })).toContain("ring-calm");
  });

  it("draws the plus ring only when asked", () => {
    expect(render()).not.toContain("<svg");
    expect(render({ ring: true })).toContain("<svg");
  });
});

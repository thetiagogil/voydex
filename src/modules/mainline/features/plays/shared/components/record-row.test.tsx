import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/domain/icons/app-icons";

import { RecordRow } from "./record-row";

const row = (props: Partial<Parameters<typeof RecordRow>[0]> = {}) =>
  renderToStaticMarkup(
    <RecordRow
      headline="Boulder Badge"
      kicker="Milestone"
      medallion={{ icon: appIcons.milestones.story, kind: "calm" }}
      variant="timeline"
      {...props}
    />,
  );

describe("RecordRow on a timeline", () => {
  it("puts when it happened at the card's right edge, after the kind", () => {
    const markup = row({ when: "Feb 14 · 12:00 PM" });

    expect(markup).toContain("justify-between");
    expect(markup.indexOf("Milestone")).toBeLessThan(
      markup.indexOf("Feb 14 · 12:00 PM"),
    );
  });

  it("keeps its medallion on the line below 1024px and inside the card from there", () => {
    const onLine = row();

    expect(onLine).toContain("lg:hidden");
    expect(onLine).toContain("hidden lg:grid");
  });

  it("is the same card off a line, its medallion always inside", () => {
    const card = row({ variant: "card" });

    expect(card).not.toContain("lg:hidden");
    expect(card).toContain("Boulder Badge");
  });

  it("takes a picture in the medallion's place", () => {
    const card = row({
      medallion: undefined,
      picture: <span data-cover="gold" />,
      variant: "card",
    });

    expect(card).toContain('data-cover="gold"');
  });
});

describe("RecordRow's tip", () => {
  const description = "Defeat Brock, the Pewter City Gym Leader.";

  it("keeps the text that explains it off the card, for its tip", () => {
    const markup = row({ description });

    /* Only a screen reader's description holds it, no words on the card. */
    expect(markup).not.toContain(`>${description}<`);
    expect(markup).toContain('data-slot="moment-tip-trigger"');
    /* The words' press covers the whole card, from a card that holds it. */
    expect(markup).toContain("after:absolute after:inset-0");
    /* As wide as the card, so the time keeps to its right edge. */
    expect(markup).toContain("block w-full");
    expect(markup).toContain(`aria-description="${description}"`);
    expect(markup).toMatch(/data-slot="card"[^>]*class="[^"]*\brelative\b/);
  });

  it("is plain words with no control when there is nothing more to say", () => {
    const markup = row();

    expect(markup).not.toContain("<button");
    expect(markup).not.toContain("moment-tip-trigger");
  });

  it("puts nothing inside the link of a card that opens a page", () => {
    const markup = row({
      description,
      href: "/app/plays/play/history?id=1#moment-2",
      variant: "card",
    });

    expect(markup).toMatch(/^<a /);
    /* A control or an article inside a link hides the link's words. */
    expect(markup).not.toContain("<button");
    expect(markup).not.toContain("<article");
    expect(markup).toContain(`aria-description="${description}"`);
    expect(markup).not.toContain(`>${description}<`);
  });

  it("opens one tip from a link card, never a Pokémon's tip over it", () => {
    const markup = row({
      description,
      href: "/app/plays/play/history?id=1#moment-2",
      medallion: {
        imageUrl: "https://assets.test/pikachu.webp",
        kind: "pokemon",
        name: "Pikachu",
        typeSlugs: ["electric"],
      },
      variant: "card",
    });

    /* The link is the one tip trigger: the medallion on it is not another. */
    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(1);
    expect(markup).toMatch(/<a [^>]*data-slot="tooltip-trigger"/);
  });

  it("lays its lines out as spans, which a button may hold", () => {
    expect(row({ description })).not.toMatch(/<p[ >]/);
  });

  it("prints the text, cut at two lines, in a short list's preview", () => {
    const markup = row({ description, preview: true });

    expect(markup).toContain(
      `<span class="text-ink-2 copy-note line-clamp-2">${description}</span>`,
    );
    /* Printed once, so it is no screen reader's description as well. */
    expect(markup).not.toContain("aria-description");
    expect(markup).toContain('data-slot="moment-tip-trigger"');
  });
});

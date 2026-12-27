import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DetailSectionCard } from "./detail-section-card";
import { DetailSectionRows } from "./detail-section-rows";

const rows = (props: Partial<Parameters<typeof DetailSectionRows>[0]> = {}) =>
  renderToStaticMarkup(
    <DetailSectionRows defaultOpen={["where-to-find"]} {...props}>
      <DetailSectionCard
        id="where-to-find"
        layout="row"
        summary="Sword and Shield · 10 places"
        title="Where to find"
      >
        <p>Route 1</p>
      </DetailSectionCard>
      <DetailSectionCard
        id="learnset"
        layout="row"
        summary="71 moves in Sword and Shield"
        title="Learnset"
        action={<button type="button">Game</button>}
      >
        <p>Thunderbolt</p>
      </DetailSectionCard>
    </DetailSectionRows>,
  ).replace(/<!-- -->/g, "");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DetailSectionCard as a row", () => {
  it("is a row that opens, its title a heading and its answer under it", () => {
    const markup = rows();

    /* A card for each row: separate things, not one block. */
    expect(markup.match(/data-slot="card"/g)).toHaveLength(2);
    expect(markup.match(/data-slot="accordion-item"/g)).toHaveLength(2);
    expect(markup).toMatch(/<h2[^>]*><button[^>]*aria-expanded="true"/);
    expect(markup).toContain('id="where-to-find"');
    expect(markup).toContain("Sword and Shield · 10 places");
    expect(markup).toContain("71 moves in Sword and Shield");
    /* The ring is drawn inside the row: the card clips what is outside. */
    expect(markup).toContain("focus-ring-inset");
  });

  it("draws an open row's content and leaves a closed row's out", () => {
    const markup = rows();

    expect(markup).toContain("Route 1");
    expect(markup).not.toContain("Thunderbolt");
  });

  it("puts a section's own control over its content, inside the row", () => {
    const markup = rows({ defaultOpen: ["learnset"] });

    expect(markup.indexOf(">Game<")).toBeGreaterThan(
      markup.indexOf("71 moves in Sword and Shield"),
    );
    expect(markup.indexOf(">Game<")).toBeLessThan(
      markup.indexOf("Thunderbolt"),
    );
    /* A section's content keeps its own links: no prose link style. */
    expect(markup).not.toContain("[&amp;_a]:underline");
  });

  it("stays a card with its title on the wall everywhere else", () => {
    const markup = renderToStaticMarkup(
      <DetailSectionCard id="learnset" summary="71 moves" title="Learnset">
        <p>Thunderbolt</p>
      </DetailSectionCard>,
    );

    expect(markup).toMatch(/^<section id="learnset"/);
    expect(markup).toContain('data-slot="section-head"');
    expect(markup).not.toContain("71 moves");
    expect(markup).not.toContain("accordion");
  });
});

describe("DetailSectionCard with nothing in it", () => {
  it("is its head alone, with no empty card, and says so on a phone too", () => {
    const markup = renderToStaticMarkup(
      <DetailSectionCard
        title="In your Plays"
        aside="Not in any Play yet"
        asideStays
      />,
    );

    expect(markup).toContain("In your Plays");
    expect(markup).toContain("Not in any Play yet");
    expect(markup).not.toContain("max-[559px]:hidden");
    expect(markup).not.toContain('data-slot="card"');
  });
});

describe("DetailSectionRows", () => {
  it("opens on the rows the device remembers", () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => JSON.stringify(["learnset"]) },
    });

    const markup = rows({ storageKey: "rows" });

    expect(markup).toContain("Thunderbolt");
    expect(markup).not.toContain("Route 1");
  });

  it("falls back to its own rows when what is stored can't be read", () => {
    for (const stored of ["{", JSON.stringify({ open: true }), "[1]"]) {
      vi.stubGlobal("window", { localStorage: { getItem: () => stored } });

      expect(rows({ storageKey: "rows" })).toContain("Route 1");
    }
  });

  it("reads nothing without a place to remember", () => {
    const getItem = vi.fn(() => JSON.stringify(["learnset"]));

    vi.stubGlobal("window", { localStorage: { getItem } });

    expect(rows()).toContain("Route 1");
    expect(getItem).not.toHaveBeenCalled();
  });
});

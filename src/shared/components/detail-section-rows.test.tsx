import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DetailSectionCard } from "./detail-section-card";
import { DetailSectionRows } from "./detail-section-rows";

const rows = (props: Partial<Parameters<typeof DetailSectionRows>[0]> = {}) =>
  renderToStaticMarkup(
    <DetailSectionRows
      defaultOpen={["where-to-find"]}
      groups={[
        {
          title: "Finding it",
          rows: [
            <DetailSectionCard
              key="where-to-find"
              id="where-to-find"
              layout="row"
              summary="Sword and Shield · 10 places"
              title="Where to find"
            >
              <p>Route 1</p>
            </DetailSectionCard>,
          ],
        },
        {
          note: "Abilities arrive in Generation III.",
          title: "Battling",
          rows: [
            <DetailSectionCard
              key="learnset"
              id="learnset"
              layout="row"
              summary="71 moves in Sword and Shield"
              title="Learnset"
              action={<button type="button">Game</button>}
            >
              <p>Thunderbolt</p>
            </DetailSectionCard>,
          ],
        },
        {
          note: "Breeding arrives in Generation II.",
          rows: [null],
          title: "Raising",
        },
      ]}
      {...props}
    />,
  ).replace(/<!-- -->/g, "");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DetailSectionCard as a row", () => {
  it("is a row that opens, its title a heading and its answer under it", () => {
    const markup = rows();

    /* One card for a group's rows: a row has none of its own. */
    expect(markup.match(/data-slot="card"/g)).toHaveLength(2);
    expect(markup.match(/data-slot="accordion-item"/g)).toHaveLength(2);
    /* A row is a heading under its group's title on the wall. */
    expect(markup).toMatch(/<h3[^>]*><button[^>]*aria-expanded="true"/);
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

describe("DetailSectionRows", () => {
  it("puts each group's rows in its own card under its title on the wall", () => {
    const markup = rows();

    expect(markup).toMatch(/<h2[^>]*>Finding it<\/h2>/);
    expect(markup).toMatch(/<h2[^>]*>Battling<\/h2>/);
    expect(markup.indexOf("Battling")).toBeGreaterThan(
      markup.indexOf("Route 1"),
    );
    expect(markup).toContain("Abilities arrive in Generation III.");
    /* A group left without rows keeps its title and its line, no card. */
    expect(markup).toMatch(
      /Raising<\/h2>.*?Breeding arrives in Generation II\.<\/p><\/section><\/div>$/,
    );
  });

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

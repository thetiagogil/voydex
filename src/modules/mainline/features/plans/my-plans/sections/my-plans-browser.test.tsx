import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import type { MyPlan } from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";

import { MyPlansGrid } from "./my-plans-browser";

const plan: MyPlan = {
  gameName: "Pokémon Sword",
  gameShortName: "Sword",
  gameSlug: "sword",
  id: "plan-1",
  isArchived: false,
  linkedPlayCount: 0,
  memberCount: 0,
  members: [],
  name: "Galar team",
  updatedAt: null,
  versionGroupName: "Sword / Shield",
  versionGroupSlug: "swsh",
};

const getCard = (markup: string) =>
  markup.match(/<div data-slot="card"[^>]*>/)?.[0] ?? "";

describe("MyPlansGrid", () => {
  it("draws a Plan as a card that opens, its menu inside the card", () => {
    const markup = renderToStaticMarkup(<MyPlansGrid plans={[plan]} />);

    /* The small edge of what opens, and the link stretched over the card. */
    expect(getCard(markup)).toContain("shadow-open");
    expect(markup).toContain('data-slot="card-open"');
    expect(markup).toMatch(
      /<a [^>]*href="[^"]*plan-1[^"]*"[^>]*>.*Galar team.*<\/a>/,
    );
    /* The menu lifts with the card: inside it, after the link, not in it. */
    const menu = markup.indexOf("Galar team: more actions");

    expect(menu).toBeGreaterThan(markup.indexOf("</a>"));
    expect(menu).toBeLessThan(markup.lastIndexOf("</div></li>"));
  });

  it("shows the team first: six square slots on a board, open ones dashed", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid
        plans={[
          {
            ...plan,
            members: [
              {
                formSlug: "grookey",
                imageUrl: null,
                name: "Grookey",
                slot: 1,
                typeSlugs: ["grass"],
              },
            ],
          } as MyPlan,
        ]}
      />,
    );
    const board = markup.match(
      /<ul aria-label="Team"[^>]*>[\s\S]*?<\/ul>/,
    )?.[0];

    expect(board).toContain("grid-cols-3");
    /* No panel behind them: each type's tint sits on the white card. */
    expect(board).not.toContain("bg-band");
    expect(board!.match(/Open slot \d/g)).toHaveLength(5);
    expect(board).not.toContain("rounded-full");
    /* The name stays on one line, cut with … when long. */
    expect(markup.match(/<h2[^>]*>/)?.[0]).toContain("truncate");
    /* The picture comes before the Plan's name. */
    expect(markup.indexOf('aria-label="Team"')).toBeLessThan(
      markup.indexOf("Galar team"),
    );
  });

  it("names the version as a small tag under the name, never a big cover", () => {
    const markup = renderToStaticMarkup(<MyPlansGrid plans={[plan]} />);

    expect(markup).toContain(">Sword</span>");
    expect(markup).not.toContain("Shield");
    expect(markup).not.toContain('alt="Pokémon Sword cover art"');
    expect(markup.indexOf("Galar team")).toBeLessThan(
      markup.indexOf(">Sword</span>"),
    );
  });

  it("says how many Plays use it, and nothing when none does", () => {
    expect(renderToStaticMarkup(<MyPlansGrid plans={[plan]} />)).not.toContain(
      "Used by",
    );
    expect(
      renderToStaticMarkup(
        <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
      ),
    ).toContain("Used by 2 Plays");
  });

  it("sets the game, the count and the menu's room on one line where the card is wide enough", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
    );
    const line = markup.match(
      /<div class="[^"]*">(?=<p[^>]*>(?:(?!<\/div>)[\s\S])*Used by 2 Plays)/,
    )?.[0];

    /* The card is the measure: a narrow one stacks the two. */
    expect(markup).toContain("@container/plan");
    expect(line).toContain("flex-col");
    expect(line).toContain("@[17.5rem]/plan:flex-row");
    /* Room for the "⋯" at its end. */
    expect(line).toContain("pr-10");
    /* A long game name gives way, the count never does. */
    expect(markup).toContain('<span class="truncate">Sword</span>');
    expect(markup).toContain('<p class="shrink-0">Used by 2 Plays</p>');
  });

  it("keeps an archived Plan flat and shut", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid plans={[{ ...plan, isArchived: true }]} />,
    );

    expect(getCard(markup)).toContain("shadow-card");
    expect(getCard(markup)).not.toContain("shadow-open");
    expect(markup).not.toContain('data-slot="card-open"');
    expect(markup).not.toContain("<a ");
  });
});

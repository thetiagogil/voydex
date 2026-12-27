import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import type { MyPlan } from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";

import { MyPlansGrid } from "./my-plans-browser";

const plan: MyPlan = {
  gameId: 1,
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
                abilityId: null,
                formId: 81000,
                gender: null,
                heldItemId: null,
                natureId: null,
                moveIds: [null, null, null, null],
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

  /* What a reader gets from the markup, tags aside. */
  const getWords = (markup: string) =>
    markup.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");

  it("says how many Plays use it, and nothing when none does", () => {
    expect(renderToStaticMarkup(<MyPlansGrid plans={[plan]} />)).not.toContain(
      "Used by",
    );
    expect(
      getWords(
        renderToStaticMarkup(
          <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
        ),
      ),
    ).toContain("Used by 2 Plays");
  });

  it("sets the game, the count and the menu's room on one line where the card is wide enough", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
    );
    const line =
      markup.match(
        /<div class="([^"]*)"><p[^>]*>(?:(?!<\/div>)[\s\S])*2 Plays/,
      )?.[1] ?? "";

    /* The card is the measure. */
    expect(markup).toContain("@container/plan");
    expect(line).toContain("@[14rem]/plan:flex-row");
    /* Room for the "⋯" at the line's end. */
    expect(line).toContain("@[14rem]/plan:pr-10");
    /* A long game name gives way, the count never does or breaks. */
    expect(markup).toContain('<span class="truncate">Sword</span>');
    expect(markup).toContain('<p class="shrink-0 whitespace-nowrap">');
  });

  it("drops Used by on a mid-width card, for the eye only", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
    );
    const prefix = markup.match(/<span class="([^"]*)">Used by/)?.[1] ?? "";

    expect(prefix).toContain("@[14rem]/plan:sr-only");
    expect(prefix).toContain("@[17.5rem]/plan:not-sr-only");
    expect(prefix).not.toContain("hidden");
  });

  it("on a narrow card sets the count over the game's line and lets the name take two", () => {
    const markup = renderToStaticMarkup(
      <MyPlansGrid plans={[{ ...plan, linkedPlayCount: 2 }]} />,
    );
    const line =
      markup.match(
        /<div class="([^"]*)"><p[^>]*>(?:(?!<\/div>)[\s\S])*2 Plays/,
      )?.[1] ?? "";

    /* The game stays first to a reader, and keeps the "⋯" beside it. */
    expect(line).toContain("flex-col-reverse");
    expect(markup.indexOf(">Sword</span>")).toBeLessThan(
      markup.indexOf("Used by"),
    );
    expect(markup).toMatch(
      /<p class="[^"]*\bpr-10\b[^"]*">(?:(?!<\/p>)[\s\S])*Sword/,
    );
    expect(markup.match(/<h2[^>]*>/)?.[0]).toContain(
      "@max-[14rem]/plan:line-clamp-2",
    );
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

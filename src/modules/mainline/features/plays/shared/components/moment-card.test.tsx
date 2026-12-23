import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/domain/icons/app-icons";

import { MomentCard, MomentList } from "./moment-card";

const description = "Defeat Brock, the Pewter City Gym Leader.";

const card = (props: Partial<Parameters<typeof MomentCard>[0]> = {}) =>
  renderToStaticMarkup(
    <MomentCard
      headline="Boulder Badge"
      medallion={{ icon: appIcons.milestones.story, kind: "calm" }}
      when="Feb 14"
      {...props}
    />,
  );

describe("MomentCard", () => {
  it("keeps its medallion inside the card, what happened, then when beside it", () => {
    const markup = card();

    expect(markup).toMatch(
      /data-slot="card"[\s\S]*moment-ring[\s\S]*Boulder Badge/,
    );
    expect(markup.indexOf("Boulder Badge")).toBeLessThan(
      markup.indexOf("Feb 14"),
    );
    /* One look at every size: nothing comes or goes at a breakpoint. */
    expect(markup).not.toMatch(/\b(md|lg):(hidden|grid|block)\b/);
  });

  it("gives what happened the whole width on a phone, with when beside the text under it", () => {
    const markup = card({ description });

    /* What happened spans both columns, then one from a tablet up. */
    expect(markup).toMatch(/copy-strong col-span-2 min-w-0 md:col-span-1/);
    /* When sits on the second row, and on the first from a tablet up. */
    expect(markup).toMatch(
      /col-start-2 row-start-2 whitespace-nowrap md:row-start-1">Feb 14/,
    );
  });

  it("cuts what happened after two lines, and leaves the tip's reach whole", () => {
    const plain = card();
    const tipped = card({ description });

    expect(plain).toContain('<span class="line-clamp-2">Boulder Badge</span>');
    /* The words that open the tip wrap the cut ones: they are not cut. */
    expect(tipped).toMatch(
      /class="tip-words[^"]*block w-fit max-w-full"[^>]*><span class="line-clamp-2">Boulder Badge<\/span>/,
    );
  });

  it("says the start of the text on one line, and all of it in a tip", () => {
    const markup = card({ description });

    expect(markup).toContain("tip-words");
    expect(markup).toContain(`truncate">${description}</p>`);
    /* No press stretched over the card: only the words open it. */
    expect(markup).not.toContain("after:inset-0");
  });

  it("is plain words when there is nothing more to say", () => {
    expect(card()).not.toContain("tip-words");
  });

  it("is the link alone when it opens a page, its text printed, with no tip inside", () => {
    const markup = card({
      description,
      href: "/app/plays/play/history?id=1#moment-2",
    });

    expect(markup).toMatch(/^<a /);
    expect(markup).not.toContain("<article");
    expect(markup).not.toContain("<button");
    expect(markup).not.toContain("tip-words");
    /* The text that explains it, two lines at most. */
    expect(markup).toContain(`line-clamp-2">${description}</p>`);
  });

  it("still opens a Pokémon medallion's tip when it opens a page", () => {
    const markup = card({
      href: "/app/plays/play/history?id=1#moment-2",
      medallion: {
        imageUrl: "/art/squirtle.png",
        kind: "pokemon",
        name: "Squirtle",
        typeSlugs: ["water"],
      },
    });

    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(1);
  });

  it("draws no card of its own as a row of one", () => {
    const markup = card({ description, row: true });

    expect(markup).not.toContain('data-slot="card"');
    expect(markup).toMatch(/<article[\s\S]*Boulder Badge/);
  });

  it("takes the row hover, not the card's lift, as a link row", () => {
    const markup = card({
      href: "/app/plays/play/history?id=1#moment-2",
      row: true,
    });

    expect(markup).toMatch(/^<a [^>]*hover:bg-hover/);
    expect(markup).not.toContain('data-slot="card"');
    expect(markup).not.toContain("group/card-link");
  });

  it("says which Play last, where moments come from several", () => {
    const markup = card({ description, play: "Red run" });

    expect(markup.indexOf("Feb 14")).toBeLessThan(markup.indexOf("Red run"));
    expect(markup.indexOf(description)).toBeLessThan(markup.indexOf("Red run"));
  });
});

describe("MomentList", () => {
  it("is a plain list with no line", () => {
    const markup = renderToStaticMarkup(
      <MomentList labelledBy="moments">
        <li>a</li>
      </MomentList>,
    );

    expect(markup).toContain('aria-labelledby="moments"');
    expect(markup).not.toContain("timeline-line");
    expect(markup).not.toContain('data-slot="card"');
  });

  it("is one card holding its rows when joined", () => {
    const markup = renderToStaticMarkup(
      <MomentList joined labelledBy="moments">
        <li>a</li>
        <li>b</li>
      </MomentList>,
    );

    expect(markup.match(/data-slot="card"/g)).toHaveLength(1);
    expect(markup).toMatch(/data-slot="card"[\s\S]*<ul[^>]*aria-labelledby/);
  });
});

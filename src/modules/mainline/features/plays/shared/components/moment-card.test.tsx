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
    /* One look at every size: nothing moves at a breakpoint. */
    expect(markup).not.toMatch(/\blg:(hidden|grid|block)\b/);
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
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/platform/offline/use-offline-data", () => ({
  useOfflineData: () => ({
    counts: {
      games: { done: 0, total: 0 },
      images: { done: 0, total: 0 },
      learnsets: { done: 0, total: 0 },
    },
    downloadNow: () => undefined,
    state: "ready",
    usageBytes: null,
    waitingForWifi: false,
  }),
}));

import { YouPage } from "./you-page";

const leave = {
  action: async () => undefined,
  title: "Leave the app",
} as const;
const logOut = { action: async () => undefined, title: "Log out" } as const;

const render = (props: Partial<Parameters<typeof YouPage>[0]> = {}) =>
  renderToStaticMarkup(
    <YouPage
      displayName="Ash"
      email={null}
      icon={null}
      trainerSince="November 2026"
      wayOut={leave}
      {...props}
    />,
  );

const profile = {
  figures: <div data-figures="" />,
  sections: <section data-sections="" />,
  title: "Region Hopper",
};

describe("YouPage", () => {
  it("is your card and the pages about you on a computer", () => {
    const markup = render();

    expect(markup).toContain("Ash");
    expect(markup).toContain("Trainer since November 2026");
    for (const page of ["Statistics", "Collection", "Library", "Settings"]) {
      expect(markup).toContain(page);
    }
    expect(markup).not.toContain("data-figures");
    expect(markup).not.toContain("data-sections");
  });

  it("carries your trainer profile on a phone: title and figures on the card, the sections under the pages", () => {
    const markup = render({ profile });
    const card = markup.indexOf('aria-label="Your trainer card"');
    const figures = markup.indexOf("data-figures");
    const pages = markup.indexOf('aria-label="About you"');
    const sections = markup.indexOf("data-sections");

    expect(markup).toContain("Region Hopper");
    /* The figures are the card's; the pages come before the sections. */
    expect(card).toBeGreaterThan(-1);
    expect(figures).toBeGreaterThan(card);
    expect(pages).toBeGreaterThan(figures);
    expect(sections).toBeGreaterThan(pages);
  });

  it("ends on one way out: Leave the app before you log in, Log out after", () => {
    const local = render({ profile });
    const online = render({
      email: "ash@example.test",
      profile,
      wayOut: logOut,
    });

    /* Leave the app ends on Log in, so there is no Log in row. */
    expect(local).not.toContain("Log in");
    expect(local).toContain("Leave the app");
    expect(local).not.toContain("Log out");
    expect(online).toContain("Log out");
    expect(online).not.toContain("Leave the app");
    expect(online).not.toContain("Log in");

    /* Both are the same button, the last thing on the page. */
    for (const [markup, title] of [
      [local, "Leave the app"],
      [online, "Log out"],
    ] as const) {
      const button = markup.lastIndexOf("<button");

      expect(button).toBeGreaterThan(markup.indexOf("data-sections"));
      expect(markup.indexOf(title, button)).toBeGreaterThan(button);
    }
    expect(local.slice(local.lastIndexOf("<button"))).toBe(
      online
        .slice(online.lastIndexOf("<button"))
        .replace("Log out", "Leave the app"),
    );
  });
});

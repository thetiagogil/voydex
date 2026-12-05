import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const installed = vi.hoisted(() => ({ value: false }));

vi.mock("@/platform/local-db/install-prompt", () => ({
  useIsInstalled: () => installed.value,
}));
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

const render = (props: Partial<Parameters<typeof YouPage>[0]> = {}) =>
  renderToStaticMarkup(
    <YouPage
      displayName="Ash"
      email={null}
      icon={null}
      signOutAction={async () => undefined}
      trainerSince="November 2026"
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

  it("offers Log in until you have, then Log out at the foot", () => {
    const signedOut = render({ profile });
    const signedIn = render({ email: "ash@example.test", profile });

    expect(signedOut).toContain("Log in");
    expect(signedOut).not.toContain("Log out");
    expect(signedIn).not.toContain("Bring your Plays from your account");
    /* Log out is the last thing on the page, after the profile. */
    expect(signedIn.indexOf("Log out")).toBeGreaterThan(
      signedIn.indexOf("data-sections"),
    );
  });

  it("offers Leave the app in a browser and not once installed", () => {
    installed.value = false;
    expect(render()).toContain("Leave the app");

    installed.value = true;
    try {
      const markup = render();

      expect(markup).not.toContain("Leave the app");
      /* Everything else stays. */
      expect(markup).toContain("Settings");
      expect(markup).toContain("Log in");
    } finally {
      installed.value = false;
    }
  });
});

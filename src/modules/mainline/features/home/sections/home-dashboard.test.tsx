import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  badge,
  caught,
  contextByPlayId,
} from "@/modules/mainline/features/home/components/home-activity-test-fixtures";
import type { HomePageData } from "@/modules/mainline/features/home/types";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";

import { HomeDashboard } from "./home-dashboard";

/* The two parts that need the open device round them, not under test here. */
vi.mock("@/modules/mainline/shared/components/data-note", () => ({
  DataNote: () => null,
}));
vi.mock(
  "@/modules/mainline/features/plays/shared/components/first-play-start",
  () => ({ FirstPlayStart: () => null }),
);

const data: HomePageData = {
  displayName: "Ana",
  journey: null,
  profile: {
    activityMoments: [],
    contextByPlayId,
    covers: [],
    entries: [],
    favourites: [],
    figures: {
      minutes: 0,
      ownedCount: 0,
      playCount: 1,
      regionCount: 10,
      visitedRegionCount: 1,
    },
    moments: [badge, caught],
    title: "Pokémon Trainer",
  },
};

/*
 * Each card's medallion: its ring, its colours and its picture. The id a
 * Pokémon's tip gets is made anew each time it is drawn, so it is left out.
 */
const medallions = (markup: string) =>
  (markup.match(/<span[^>]*\bmoment-ring\b[\s\S]*?(?=<div)/g) ?? []).map(
    (medallion) => medallion.replace(/ id="[^"]*"/g, ""),
  );

describe("HomeDashboard", () => {
  it("draws the latest moments' medallions as their Play's History does", () => {
    const home = renderToStaticMarkup(
      <HomeDashboard data={data} renderTrainerCard={() => null} />,
    );
    const history = [badge, caught]
      .map(({ event }) =>
        renderToStaticMarkup(
          <PlayMomentCard
            context={toPlayMomentContext(contextByPlayId.red)}
            event={event}
          />,
        ),
      )
      .join("");

    expect(medallions(history)).toHaveLength(2);
    expect(medallions(home)).toEqual(medallions(history));
    expect(home).toContain("https://assets.test/badges/boulder-badge.webp");
  });
});

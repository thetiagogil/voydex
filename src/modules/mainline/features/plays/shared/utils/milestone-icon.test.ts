import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/labels/app-icon";

import {
  getMilestoneIcon,
  getMilestoneMedallion,
  isTrophyMilestone,
} from "./milestone-icon";

describe("isTrophyMilestone", () => {
  it("counts the League and the gym stand-ins as trophies", () => {
    for (const slug of ["champion", "elite-four", "trial"]) {
      expect(isTrophyMilestone(slug)).toBe(true);
    }
  });

  it("counts Z-A's promotion matches as trophies, met as battles", () => {
    expect(isTrophyMilestone("promotion-match")).toBe(true);
    expect(getMilestoneIcon("promotion-match")).toBe(appIcons.product.battle);
  });

  it("leaves story steps, choices, rivals and bosses out", () => {
    for (const slug of ["story", "decision", "rival", "boss", null]) {
      expect(isTrophyMilestone(slug)).toBe(false);
    }
  });
});

describe("getMilestoneMedallion", () => {
  const icon = getMilestoneIcon("story");

  it("wears a gym's badge in its type, with its picture", () => {
    const badge = {
      imageUrl: "https://assets.test/badges/cascade-badge.webp",
      type: "water" as const,
    };

    expect(getMilestoneMedallion({ badge, icon, isTrophy: false })).toEqual({
      ...badge,
      kind: "badge",
    });
  });

  const hala = {
    kind: "trainer" as const,
    opponent: {
      name: "Hala",
      pokemon: null,
      portraitUrl: "https://assets.test/trainers/hala.webp",
      role: "kahuna",
      typeSlug: "fighting" as const,
    },
  };

  it("keeps a badge's picture over who the milestone was about", () => {
    const badge = {
      imageUrl: "https://assets.test/badges/cascade-badge.webp",
      type: "water" as const,
    };

    expect(
      getMilestoneMedallion({ badge, icon, isTrophy: false, subject: hala })
        .kind,
    ).toBe("badge");
  });

  it("shows who it was about before a badge that is only its type's icon", () => {
    const badge = { imageUrl: null, type: "fighting" as const };

    expect(
      getMilestoneMedallion({ badge, icon, isTrophy: true, subject: hala }),
    ).toEqual({
      imageUrl: "https://assets.test/trainers/hala.webp",
      kind: "trainer",
      name: "Hala",
      typeSlug: "fighting",
    });
    expect(getMilestoneMedallion({ badge, icon, isTrophy: true })).toEqual({
      ...badge,
      kind: "badge",
    });
  });

  it("is gold for a trophy and calm blue for anything else", () => {
    expect(
      getMilestoneMedallion({ badge: null, icon, isTrophy: true }).kind,
    ).toBe("gold");
    expect(
      getMilestoneMedallion({ badge: null, icon, isTrophy: false }),
    ).toEqual({ icon: appIcons.milestones.story, kind: "calm" });
  });

  it("wears a place's mark on the quiet blue, or in gold for a trophy", () => {
    const place = { icon: appIcons.places.ship, kind: "place" as const };

    expect(
      getMilestoneMedallion({
        badge: null,
        icon,
        isTrophy: false,
        subject: place,
      }),
    ).toEqual({ icon: appIcons.places.ship, kind: "calm" });
    expect(
      getMilestoneMedallion({
        badge: null,
        icon,
        isTrophy: true,
        subject: place,
      }),
    ).toEqual({ icon: appIcons.places.ship, kind: "gold" });
  });
});

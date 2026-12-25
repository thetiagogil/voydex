import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/labels/app-icon";

import { getPlaceIcon } from "./place-icon";

describe("getPlaceIcon", () => {
  it.each([
    ["Route 1", appIcons.places.route],
    ["Cycling Road", appIcons.places.route],
    ["Pallet Town", appIcons.places.town],
    ["Viridian City", appIcons.places.city],
    ["Viridian Forest", appIcons.places.forest],
    ["Mt. Moon", appIcons.places.cave],
    ["Rock Tunnel", appIcons.places.tunnel],
    ["Professor Oak's Laboratory", appIcons.places.lab],
    ["Power Plant", appIcons.places.power],
    ["Safari Zone", appIcons.places.safari],
    ["S.S. Anne", appIcons.places.ship],
    ["Pokémon Mansion", appIcons.places.mansion],
    ["Lake of Rage", appIcons.places.lake],
    ["Sea Route 19", appIcons.places.lake],
    ["Indigo Plateau", appIcons.places.tournament],
    ["Silph Co.", appIcons.places.city],
    ["Hammerlocke", appIcons.places.city],
    ["Rolling Fields", appIcons.places.wilds],
  ])("gives %s the mark of its kind", (name, icon) => {
    expect(getPlaceIcon(name)).toBe(icon);
  });

  it("puts the rarer kind first when a name fits two", () => {
    expect(getPlaceIcon("Victory Road")).toBe(appIcons.places.cave);
    expect(getPlaceIcon("Seafoam Islands")).toBe(appIcons.places.ice);
    expect(getPlaceIcon("Shoal Cave (Route 125)")).toBe(appIcons.places.cave);
  });

  it("gives a pin to a place whose kind the name doesn't say", () => {
    expect(getPlaceIcon("Meetup Spot")).toBe(appIcons.product.location);
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";

import { TeamSection } from "./team-section";

const squirtle = {
  level: 12,
  play_pokemon_id: "squirtle",
  primaryType: { name: "Water", slug: "water" },
  secondaryType: null,
  slot: 1,
  species_name: "Squirtle",
} as unknown as MainlinePlayTeamPreviewMember;

const team = (layout: "cards" | "row") =>
  renderToStaticMarkup(
    <TeamSection
      layout={layout}
      onAdd={() => {}}
      onOpen={() => {}}
      playId="play-1"
      reserveCount={0}
      team={[squirtle]}
    />,
  );

describe("TeamSection", () => {
  it.each(["cards", "row"] as const)(
    "opens a Pokémon and an open slot in place, in its %s",
    (layout) => {
      const markup = team(layout);
      const buttons = markup.match(/<button[\s\S]*?<\/button>/g) ?? [];

      expect(
        buttons.filter((button) => /Squirtle|Add Pokémon/.test(button)),
      ).toHaveLength(2);
    },
  );

  it("leaves the page only by the link that names it", () => {
    expect(team("cards").match(/<a [^>]*href="[^"]*"/g)).toHaveLength(1);
    expect(team("cards")).toContain("Open team");
    expect(team("row")).not.toContain("<a ");
  });
});

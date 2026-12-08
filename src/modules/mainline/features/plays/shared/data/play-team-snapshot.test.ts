import { describe, expect, it } from "vitest";

import {
  getPlayTeamSnapshotFormIds,
  getPlayTeamSnapshotMemberName,
  parsePlayTeamSnapshot,
} from "./play-team-snapshot";

describe("parsePlayTeamSnapshot", () => {
  it("keeps valid members in team order with their art", () => {
    const members = parsePlayTeamSnapshot([
      { position: 2, species_name: "Wooloo", slug: "wooloo" },
      {
        is_shiny: true,
        position: 1,
        species_name: "Charizard",
        slug: "charizard",
      },
      { position: 3 },
      "not a member",
    ]);

    expect(members.map((member) => member.speciesName)).toEqual([
      "Charizard",
      "Wooloo",
    ]);
    expect(members[0]?.imageUrl).toBe(
      "https://assets.test/pokemon/home-shiny/md/charizard.webp",
    );
    expect(getPlayTeamSnapshotMemberName(members[0]!)).toBe("Charizard, shiny");
    expect(parsePlayTeamSnapshot(null)).toEqual([]);
  });

  it("gives each member every type of its form", () => {
    const members = parsePlayTeamSnapshot(
      [
        { form_id: 448, position: 1, species_name: "Lucario" },
        { form_id: 35, position: 2, species_name: "Clefairy" },
        { position: 3, species_name: "Missingno" },
      ],
      { 35: ["normal"], 448: ["fighting", "steel"] },
    );

    expect(
      members.map(({ formId, typeSlugs }) => ({ formId, typeSlugs })),
    ).toEqual([
      { formId: 448, typeSlugs: ["fighting", "steel"] },
      { formId: 35, typeSlugs: ["normal"] },
      { formId: null, typeSlugs: [] },
    ]);
  });
});

describe("getPlayTeamSnapshotFormIds", () => {
  it("lists the forms a snapshot names", () => {
    expect(
      getPlayTeamSnapshotFormIds([
        { form_id: 448, position: 1 },
        { form_id: null, position: 2 },
        { form_id: "x", position: 3 },
        "not a member",
        { form_id: 35, position: 4 },
      ]),
    ).toEqual([448, 35]);
    expect(getPlayTeamSnapshotFormIds(null)).toEqual([]);
  });
});

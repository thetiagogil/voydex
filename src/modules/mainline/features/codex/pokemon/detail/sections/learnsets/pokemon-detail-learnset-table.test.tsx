import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonDetailLearnsetTable } from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnset-table";
import type { PokemonLearnsetSummary } from "@/modules/reference/types";

/* Seeded version group ids. */
const swordShield = 18;
const legendsArceus = 22;
const legendsZa = 26;

const flamethrower = {
  attributes: {
    accuracy: 100,
    damage_class: "special",
    effect_summary: "May burn the target (10% chance).",
    power: 90,
    pp: 15,
  },
  game: null,
  learnset: {
    id: 1,
    learn_method_id: 1,
    level_learned_at: 24,
    machine_label: null,
    move_id: 53,
    target_version_group_id: swordShield,
  },
  method: { name: "Level up", slug: "level_up" },
  move: { name: "Flamethrower" },
  sourceVersionGroup: null,
  targetVersionGroup: null,
  type: { name: "Fire", slug: "fire" },
} as unknown as PokemonLearnsetSummary;

/* The table on a computer, as its titles and the one row's words. */
const readTable = (versionGroupId: number) => {
  const markup = renderToStaticMarkup(
    <PokemonDetailLearnsetTable
      learnsets={[flamethrower]}
      versionGroupId={versionGroupId}
    />,
  );

  return {
    markup,
    titles: ["Category", "Power", "Accuracy", "PP", "What it does"].filter(
      (title) => markup.includes(`>${title}<`),
    ),
  };
};

describe("PokemonDetailLearnsetTable", () => {
  it("shows every figure and what the move does in a main series game", () => {
    const { markup, titles } = readTable(swordShield);

    expect(titles).toEqual([
      "Category",
      "Power",
      "Accuracy",
      "PP",
      "What it does",
    ]);
    expect(markup).toContain("May burn the target (10% chance).");
  });

  it("leaves out the main series' words in Legends: Arceus", () => {
    const { markup, titles } = readTable(legendsArceus);

    expect(titles).toEqual(["Category", "Power", "Accuracy", "PP"]);
    expect(markup).not.toContain("May burn the target");
  });

  it("leaves out accuracy and PP in Legends: Z-A, which has neither", () => {
    const { markup, titles } = readTable(legendsZa);

    expect(titles).toEqual(["Category", "Power"]);
    expect(markup).toContain("90");
    expect(markup).not.toContain("100");
  });
});

import { describe, expect, it } from "vitest";

import type {
  Game,
  LearnMethod,
  PokemonLearnsetSummary,
  VersionGroup,
} from "@/modules/reference/types";

import {
  POKEMON_DETAIL_LEARNSET_ALL_METHODS,
  formatPokemonDetailLearnsetValue,
  getFilteredPokemonDetailLearnsets,
  getPokemonDetailLearnsetAddedContentName,
  getPokemonDetailLearnsetMethodDetail,
  getPokemonDetailLearnsetMethodOptions,
  getPokemonDetailLearnsetOpeningMethod,
} from "./pokemon-detail-learnset-table-model";

const levelUp = { name: "Level up", slug: "level_up", sort_order: 1 };
const machine = { name: "Machine", slug: "tm", sort_order: 2 };
const egg = { name: "Egg", slug: "egg", sort_order: 3 };

const learnset = (
  move: string,
  method: typeof levelUp,
  {
    damageClass = "physical",
    level = null,
    machineLabel = null,
    sortOrder = 1,
    type = "Normal",
  }: {
    damageClass?: string;
    level?: number | null;
    machineLabel?: string | null;
    sortOrder?: number;
    type?: string;
  } = {},
) =>
  ({
    attributes: { damage_class: damageClass },
    game: null,
    learnset: {
      condition_summary: null,
      level_learned_at: level,
      machine_label: machineLabel,
      sort_order: sortOrder,
    },
    method: method as LearnMethod,
    move: { name: move },
    sourceVersionGroup: null,
    targetVersionGroup: null,
    type: { name: type },
  }) as unknown as PokemonLearnsetSummary;

/* Pikachu, a few moves of each kind. */
const thunderShock = learnset("Thunder Shock", levelUp, {
  damageClass: "special",
  level: 1,
  type: "Electric",
});
const quickAttack = learnset("Quick Attack", levelUp, {
  level: 5,
  sortOrder: 2,
});
const thunderbolt = learnset("Thunderbolt", machine, {
  damageClass: "special",
  machineLabel: "TM24",
  type: "Electric",
});
const volt = learnset("Volt Tackle", egg, { type: "Electric" });
const moves = [volt, thunderbolt, quickAttack, thunderShock];

describe("getPokemonDetailLearnsetMethodOptions", () => {
  it("counts every move, then each way to learn one, in method order", () => {
    expect(getPokemonDetailLearnsetMethodOptions(moves)).toEqual([
      { count: 4, label: "All", value: POKEMON_DETAIL_LEARNSET_ALL_METHODS },
      { count: 2, label: "Level up", value: "level_up" },
      { count: 1, label: "TM", value: "tm" },
      { count: 1, label: "Egg", value: "egg" },
    ]);
  });

  it("puts All after the ways for a table that opens on one of them (a phone)", () => {
    expect(
      getPokemonDetailLearnsetMethodOptions(moves, { allLast: true }).map(
        (option) => option.label,
      ),
    ).toEqual(["Level up", "TM", "Egg", "All"]);
  });
});

describe("getPokemonDetailLearnsetOpeningMethod", () => {
  const opening = (learnsets: typeof moves) =>
    getPokemonDetailLearnsetOpeningMethod(
      getPokemonDetailLearnsetMethodOptions(learnsets, { allLast: true }),
    );

  it("opens on the moves learned by level", () => {
    expect(opening(moves)).toBe("level_up");
    /* Wherever All sits among the tabs. */
    expect(
      getPokemonDetailLearnsetOpeningMethod(
        getPokemonDetailLearnsetMethodOptions(moves),
      ),
    ).toBe("level_up");
  });

  it("opens on the first way there is when nothing is learned by level", () => {
    expect(opening([volt, thunderbolt])).toBe("tm");
  });

  it("opens on All when no move is recorded", () => {
    expect(opening([])).toBe(POKEMON_DETAIL_LEARNSET_ALL_METHODS);
  });
});

describe("getFilteredPokemonDetailLearnsets", () => {
  const names = (method: string, query = "") =>
    getFilteredPokemonDetailLearnsets({
      learnsets: moves,
      method,
      query,
    }).map((summary) => summary.move.name);

  it("sorts by method, then the game's own order", () => {
    expect(names(POKEMON_DETAIL_LEARNSET_ALL_METHODS)).toEqual([
      "Thunder Shock",
      "Quick Attack",
      "Thunderbolt",
      "Volt Tackle",
    ]);
  });

  it("keeps one way to learn a move", () => {
    expect(names("level_up")).toEqual(["Thunder Shock", "Quick Attack"]);
  });

  it("searches the move, its type, its class and how it's learned", () => {
    expect(names("all", "  ELECTRIC ")).toEqual([
      "Thunder Shock",
      "Thunderbolt",
      "Volt Tackle",
    ]);
    expect(names("all", "tm 24")).toEqual(["Thunderbolt"]);
    expect(names("all", "lv. 5")).toEqual(["Quick Attack"]);
    expect(names("all", "special")).toEqual(["Thunder Shock", "Thunderbolt"]);
    expect(names("level_up", "volt")).toEqual([]);
  });
});

describe("getPokemonDetailLearnsetMethodDetail", () => {
  it("writes how a move is learned short enough for a phone", () => {
    expect(getPokemonDetailLearnsetMethodDetail(quickAttack)).toBe("Lv. 5");
    expect(getPokemonDetailLearnsetMethodDetail(thunderbolt)).toBe("TM 24");
    expect(getPokemonDetailLearnsetMethodDetail(volt)).toBe("Egg");
    expect(
      getPokemonDetailLearnsetMethodDetail(
        learnset("Thunder Punch", levelUp, { level: 0 }),
      ),
    ).toBe("Evo.");
  });
});

describe("getPokemonDetailLearnsetAddedContentName", () => {
  it("names the expansion that added a move, else the one game that has it", () => {
    const fromDlc = {
      ...quickAttack,
      sourceVersionGroup: {
        name: "The Isle of Armor",
        parent_version_group_id: 20,
      } as VersionGroup,
    };
    const swordOnly = {
      ...quickAttack,
      game: { name: "Pokémon Sword" } as Game,
    };

    expect(getPokemonDetailLearnsetAddedContentName(fromDlc)).toBe(
      "The Isle of Armor",
    );
    expect(getPokemonDetailLearnsetAddedContentName(swordOnly)).toBe(
      "Sword only",
    );
    expect(getPokemonDetailLearnsetAddedContentName(quickAttack)).toBeNull();
  });
});

describe("formatPokemonDetailLearnsetValue", () => {
  it("leaves a value the move doesn't have empty, but keeps a zero", () => {
    expect(formatPokemonDetailLearnsetValue(null)).toBeNull();
    expect(formatPokemonDetailLearnsetValue(undefined, "%")).toBeNull();
    expect(formatPokemonDetailLearnsetValue(0, "%")).toBe("0%");
    expect(formatPokemonDetailLearnsetValue(90)).toBe("90");
  });
});

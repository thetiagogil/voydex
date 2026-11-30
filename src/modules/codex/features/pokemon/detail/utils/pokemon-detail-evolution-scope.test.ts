import { describe, expect, it } from "vitest";

import { getPokemonDetailScopedEvolutionEdges } from "./pokemon-detail-evolution-scope";
import {
  edge,
  family,
  species,
} from "./pokemon-detail-evolution-test-fixtures";

/* Each edge as "from form → to form". */
const pairsOf = (
  edges: ReturnType<typeof getPokemonDetailScopedEvolutionEdges>,
) => edges.map(({ edge }) => `${edge.from_form_id}→${edge.to_form_id}`);

/* Every member's every form, handed out by these version groups. */
const everywhere = (
  members: ReturnType<typeof species>[],
  versionGroupIds: number[],
) =>
  versionGroupIds.flatMap((versionGroupId) =>
    members.map((member) => ({
      formId: null,
      speciesId: member.species.id,
      versionGroupId,
    })),
  );

describe("getPokemonDetailScopedEvolutionEdges", () => {
  const magneton = species(82, "Magneton");
  const magnezone = species(462, "Magnezone");
  /* Mt. Coronet from Generation 4, the Thunder Stone from Generation 8. */
  const place = edge(magneton, magnezone, { introduced_generation_id: 4 });
  const stone = edge(magneton, magnezone, {
    introduced_generation_id: 8,
    sort_order: 2,
  });
  /* Brilliant Diamond (version group 20) keeps Mt. Coronet. */
  const placeInBdsp = edge(magneton, magnezone, {
    introduced_generation_id: 8,
    sort_order: 3,
    version_group_id: 20,
  });
  const magnets = family(
    [magneton, magnezone],
    [place, stone, placeInBdsp],
    everywhere([magneton, magnezone], [12, 19, 20]),
  );

  it("follows the rule of the game's own generation", () => {
    expect(
      getPokemonDetailScopedEvolutionEdges({
        activeFormId: null,
        activeSpeciesId: 82,
        activeVersionGroupIds: [12],
        family: magnets,
        generationSortOrder: 4,
      }),
    ).toEqual([place]);
    expect(
      getPokemonDetailScopedEvolutionEdges({
        activeFormId: null,
        activeSpeciesId: 82,
        activeVersionGroupIds: [19],
        family: magnets,
        generationSortOrder: 8,
      }),
    ).toEqual([stone]);
  });

  it("takes a game's own rule over its generation's", () => {
    expect(
      getPokemonDetailScopedEvolutionEdges({
        activeFormId: null,
        activeSpeciesId: 82,
        activeVersionGroupIds: [20],
        family: magnets,
        generationSortOrder: 8,
      }),
    ).toEqual([placeInBdsp]);
  });

  it("drops an evolution into a Pokémon the game never hands out", () => {
    const eevee = species(133, "Eevee");
    const vaporeon = species(134, "Vaporeon");
    const espeon = species(196, "Espeon");
    const water = edge(eevee, vaporeon);
    const sun = edge(eevee, espeon, { introduced_generation_id: 2 });
    /* Let's Go (version group 17) has no Espeon. */
    const letsGo = family(
      [eevee, vaporeon, espeon],
      [water, sun],
      everywhere([eevee, vaporeon], [17]),
    );

    expect(
      getPokemonDetailScopedEvolutionEdges({
        activeFormId: null,
        activeSpeciesId: 133,
        activeVersionGroupIds: [17],
        family: letsGo,
        generationSortOrder: 7,
      }),
    ).toEqual([water]);
  });

  describe("on a family whose forms evolve apart", () => {
    /* Meowth 5200, Alolan 5201, Galarian 5202; Persian 5300, Alolan 5301. */
    const meowth = species(52, "Meowth", [5200, 5201, 5202]);
    const persian = species(53, "Persian", [5300, 5301]);
    const perrserker = species(863, "Perrserker");
    const kanto = edge(meowth, persian);
    const alola = edge(meowth, persian, {
      from_form_id: 5201,
      to_form_id: 5301,
    });
    const galar = edge(meowth, perrserker, { from_form_id: 5202 });
    const cats = family(
      [meowth, persian, perrserker],
      [kanto, alola, galar],
      everywhere([meowth, persian, perrserker], [19]),
    );
    const scoped = (activeFormId: number | null, activeSpeciesId = 52) =>
      pairsOf(
        getPokemonDetailScopedEvolutionEdges({
          activeFormId,
          activeSpeciesId,
          activeVersionGroupIds: [19],
          family: cats,
          generationSortOrder: 8,
        }),
      );

    it("shows only the open form's line", () => {
      expect(scoped(5200)).toEqual(["5200→5300"]);
      expect(scoped(5201)).toEqual(["5201→5301"]);
      expect(scoped(5202)).toEqual(["5202→86300"]);
      expect(scoped(5301, 53)).toEqual(["5201→5301"]);
    });

    it("shows every line when no form is open", () => {
      expect(scoped(null)).toEqual(["5200→5300", "5201→5301", "5202→86300"]);
    });
  });
});

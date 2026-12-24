import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  battleFormMechanics,
  type MemberBattle,
  type MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";

import { BattleFormNote, BattleMovesSection } from "./battle-form-note";

const mega: MemberBattleForm = {
  abilityName: "Tough Claws",
  formId: 1,
  label: "Mega X",
  maxMoves: null,
  mechanic: battleFormMechanics.megaEvolution,
  name: "Mega Charizard X",
  primaryType: null,
  secondaryType: null,
  slug: "mega-charizard-x",
  statChanges: [{ change: 46, key: "attack" }],
  warning: null,
};

const battle: MemberBattle = { forms: [], zCrystal: null, zMoves: [] };

describe("BattleFormNote", () => {
  it("says what the form changes", () => {
    const html = renderToStaticMarkup(
      <BattleFormNote battleForm={mega} showsAbility />,
    );

    expect(html).toContain("In battle as Mega Charizard X");
    expect(html).toContain("Ability Tough Claws");
    expect(html).not.toContain('role="status"');
  });

  it("says what the Pokémon still needs to reach it", () => {
    expect(
      renderToStaticMarkup(
        <BattleFormNote
          battleForm={{ ...mega, warning: "Needs to hold Charizardite X." }}
          showsAbility
        />,
      ),
    ).toContain("Needs to hold Charizardite X.");
  });

  it("leaves no gap for a form that changes only its moves", () => {
    expect(
      renderToStaticMarkup(
        <BattleFormNote
          battleForm={{ ...mega, abilityName: null, statChanges: [] }}
          showsAbility
        />,
      ),
    ).toBe("");
  });

  it("leaves the ability out where the game has none", () => {
    expect(
      renderToStaticMarkup(
        <BattleFormNote battleForm={mega} showsAbility={false} />,
      ),
    ).not.toContain("Tough Claws");
  });
});

describe("BattleMovesSection", () => {
  it("draws nothing for a form that keeps its moves, or none at all", () => {
    expect(
      renderToStaticMarkup(
        <>
          <BattleMovesSection battle={battle} battleForm={mega} />
          <BattleMovesSection battle={battle} battleForm={null} />
          <BattleMovesSection battle={null} battleForm={null} />
        </>,
      ),
    ).toBe("");
  });

  it("says when no move can use the held Z-Crystal", () => {
    const html = renderToStaticMarkup(
      <BattleMovesSection
        battle={{ ...battle, zCrystal: { id: 1, name: "Firium Z" } }}
        battleForm={null}
      />,
    );

    expect(html).toContain("Z-Moves with Firium Z");
    expect(html).toContain("None of its moves can use Firium Z.");
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";

import { TeamRosterCompactCard } from "./team-roster-compact-card";

const scarlet = resolveGameMechanics({
  gameId: 1,
  generationId: 9,
  versionGroupId: 1,
});

const salsa = {
  ability_name: "Blaze",
  ball_item_name: "Great Ball",
  form_name: "Crocalor",
  gender: "male",
  held_item_name: "Charcoal",
  is_default_form: true,
  level: 35,
  moves: [],
  nature_name: "Hasty",
  nickname: "Salsa",
  primaryType: { name: "Fire", slug: "fire" },
  secondaryType: null,
  personal_notes: "Soft spot for this one.",
  roster_state_slug: "active",
  slot: 1,
  species_name: "Crocalor",
  tera_type_name: "Water",
} as unknown as MainlinePlayTeamMember;

const render = (member: MainlinePlayTeamMember) =>
  renderToStaticMarkup(
    <TeamRosterCompactCard
      brokenRules={[]}
      detail="Active slot 1"
      dropTarget={false}
      mechanics={scarlet}
      member={member}
      onSelect={() => undefined}
      selected={false}
    />,
  );
/* What the card draws, without the names only a screen reader hears. */
const getWords = (html: string) => html.replace(/<[^>]*>/g, " ");

describe("TeamRosterCompactCard", () => {
  it("shows a nickname alone, and still says the species aloud", () => {
    const html = render(salsa);

    expect(getWords(html)).toContain("Salsa");
    expect(getWords(html)).not.toContain("Crocalor");
    expect(html).toContain(
      'aria-label="Salsa Lv. 35, Crocalor, Active slot 1"',
    );
  });

  it("writes the held item, and names the ball on its picture", () => {
    const html = render(salsa);

    expect(html).toContain('aria-label="Great Ball"');
    expect(getWords(html)).toMatch(/Held item\s+Charcoal/);
  });

  it("makes a fact that explains itself a button a keyboard can open", () => {
    const html = render({
      ...salsa,
      abilityEffectSummary: "Powers up Fire-type moves when HP is low.",
    } as unknown as MainlinePlayTeamMember);

    expect(html).toMatch(/<span[^>]*role="button"[^>]*>Blaze</);
  });

  it("leaves the Tera Type and the note to the sheet", () => {
    const html = render(salsa);

    expect(html).not.toContain("Tera Type");
    expect(html).not.toContain("Your note");
  });
});

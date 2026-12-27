import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";

import type { PokemonDetailAbilitySlot } from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-abilities-model";
import type { EggGroup } from "@/modules/reference/types";
import { Accordion } from "@/shared/components/ui/accordion";

import { PokemonDetailDetailsCard } from "./pokemon-detail-details-card";

type Props = ComponentProps<typeof PokemonDetailDetailsCard>;

const ability = (id: number, label: string, name: string) =>
  ({
    ability: { id, name },
    effectSummary: `What ${name} does.`,
    label,
    token: label.toLowerCase(),
  }) as unknown as PokemonDetailAbilitySlot;

const eggGroup = (id: number, name: string) => ({ id, name }) as EggGroup;

const breeding: Props["breeding"] = {
  eggCycles: 20,
  eggGroups: [eggGroup(1, "Monster"), eggGroup(13, "Dragon")],
  femaleRatioEighths: 1,
  hasGender: true,
};

const number = (versionGroupSlug: string, name: string, label: string) => ({
  key: `${versionGroupSlug}-${name}`,
  name,
  numberLabel: label,
  pokedexSlug: name.toLowerCase(),
  versionGroupSlug,
});

const toMarkup = (props: Partial<Props> = {}) =>
  renderToStaticMarkup(
    <PokemonDetailDetailsCard
      abilities={[
        ability(1, "Primary", "Synchronize"),
        ability(2, "Secondary", "Inner Focus"),
        ability(3, "Hidden", "Magic Guard"),
      ]}
      abilitiesAbsence={null}
      breeding={breeding}
      breedingAbsence={null}
      dexNumbers={[
        { gameName: null, numbers: [number("rb", "Kanto", "#065")] },
      ]}
      training={{
        baseExperience: 225,
        baseFriendship: 70,
        catchRate: 50,
        evYield: [{ points: 3, stat: "Sp. Atk" }],
        growthRate: { levelOneHundredExperience: 1059860, name: "Medium Slow" },
      }}
      trainingAbsence={null}
      {...props}
    />,
  );

/* The words alone, a space between two pieces. */
const toText = (markup: string) =>
  markup
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ %/g, "%");

const rowTitles = (markup: string) =>
  [...markup.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((match) => match[1]);

describe("PokemonDetailDetailsCard", () => {
  it("has four rows, each named, with every ability and what it does", () => {
    const markup = toMarkup();
    const text = toText(markup);

    expect(rowTitles(markup)).toEqual([
      "Abilities",
      "Training",
      "Breeding",
      "Pokédex numbers",
    ]);
    expect(text).toContain("Primary Synchronize What Synchronize does.");
    expect(text).toContain("Secondary Inner Focus What Inner Focus does.");
    expect(text).toContain("Hidden Magic Guard What Magic Guard does.");
    expect(text).toContain("EV yield 3 Sp. Atk");
    expect(text).toContain(
      "Growth rate Medium Slow 1,059,860 Exp. at level 100",
    );
    expect(text).toContain("87.5% male");
    expect(text).toContain("Egg groups Monster and Dragon");
  });

  it("says when what an ability does isn't recorded", () => {
    const steadfast = {
      ...ability(1, "Primary", "Steadfast"),
      effectSummary: null,
    };

    expect(toText(toMarkup({ abilities: [steadfast] }))).toMatch(
      /Steadfast What it does isn(&#x27;|')t recorded yet\./,
    );
  });

  it("keeps its rows in a game without abilities or eggs, each one line with a link to where it starts", () => {
    const markup = toMarkup({
      abilities: [],
      abilitiesAbsence: {
        href: "/app/codex/pokemon/abra?game=rs",
        note: { arrivesIn: 3, text: "Start in" },
      },
      breeding: { ...breeding, hasGender: false },
      breedingAbsence: {
        href: null,
        note: { arrivesIn: 2, text: "Starts in" },
      },
    });

    expect(rowTitles(markup)).toHaveLength(4);
    expect(toText(markup)).toContain("Abilities Start in Generation III");
    expect(markup).toContain('href="/app/codex/pokemon/abra?game=rs"');
    expect(toText(markup)).toContain("Breeding Starts in Generation II");
    expect(toText(markup)).not.toContain("Egg");
  });

  it("names the game that leaves abilities out for good", () => {
    expect(
      toText(
        toMarkup({
          abilities: [],
          abilitiesAbsence: {
            href: null,
            note: { arrivesIn: null, text: "No abilities in Legends: Arceus" },
          },
        }),
      ),
    ).toContain("Abilities No abilities in Legends: Arceus");
  });

  it("keeps the gender in a game with gender and no eggs", () => {
    const text = toText(
      toMarkup({
        breeding: { ...breeding, femaleRatioEighths: null },
        breedingAbsence: {
          href: null,
          note: { arrivesIn: null, text: "No eggs or Day Care in Let's Go" },
        },
      }),
    );

    expect(text).toContain("Gender Genderless Eggs None in this game");
    expect(text).not.toContain("Egg cycles");
  });

  it("leaves out what the game doesn't count", () => {
    const text = toText(
      toMarkup({
        training: {
          baseExperience: 65,
          baseFriendship: null,
          catchRate: 45,
          evYield: null,
          growthRate: null,
        },
      }),
    );

    expect(text).toContain(
      "Training Catch rate 45 Base experience 65 Breeding",
    );
  });

  it("says which game a number is for when two number one Pokédex differently", () => {
    const markup = toMarkup({
      dexNumbers: [
        { gameName: "Sun and Moon", numbers: [number("sm", "Alola", "#044")] },
        {
          gameName: "Ultra Sun and Ultra Moon",
          numbers: [number("usum", "Alola", "#051")],
        },
      ],
    });

    expect(toText(markup)).toContain(
      "Sun and Moon Alola #044 Ultra Sun and Ultra Moon Alola #051",
    );
  });

  it("has no Pokédex row for a Pokémon no regional Pokédex lists", () => {
    expect(rowTitles(toMarkup({ dexNumbers: [] }))).not.toContain(
      "Pokédex numbers",
    );
  });

  it("says its answer as a closed row on a phone", () => {
    const toRow = (props: Partial<Props>) =>
      toText(
        renderToStaticMarkup(
          <Accordion>
            <PokemonDetailDetailsCard
              layout="row"
              abilities={[]}
              abilitiesAbsence={null}
              breeding={breeding}
              breedingAbsence={null}
              dexNumbers={[]}
              training={null}
              trainingAbsence={null}
              {...props}
            />
          </Accordion>,
        ),
      );

    expect(toRow({ abilities: [ability(1, "Primary", "Blaze")] })).toContain(
      "Details (ability) Blaze",
    );
    expect(toRow({})).toContain("Not recorded yet");
  });
});

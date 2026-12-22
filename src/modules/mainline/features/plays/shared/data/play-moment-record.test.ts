import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/labels/app-icon";

import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

import {
  getPlayMomentRecord,
  getPlayMomentTypeSlugsByFormId,
} from "./play-moment-record";

const event = (fields: Partial<Record<string, unknown>>) =>
  ({
    body: null,
    event_id: "event",
    event_type_name: null,
    milestone_id: null,
    pokemon_refs: [],
    title: null,
    ...fields,
  }) as unknown as MainlinePlayTimelineEvent;

const evolution = event({
  event_type_slug: "pokemon_evolved",
  pokemon_refs: [
    { form_id: 1, role: "from", species_name: "Toxel", slug: "toxel" },
    {
      form_id: 2,
      role: "to",
      species_name: "Toxtricity",
      slug: "toxtricity-amped",
    },
  ],
});

describe("getPlayMomentRecord", () => {
  it("wears the Pokémon a moment left on the team, on the neutral tint by default", () => {
    const record = getPlayMomentRecord(evolution);

    expect(record.label).toBe("Team");
    expect(record.faded).toBe(false);
    expect(record.medallion).toEqual({
      imageUrl: "https://assets.test/pokemon/home/md/toxtricity-amped.webp",
      kind: "pokemon",
      name: "Toxtricity",
      typeSlugs: [],
    });
    expect(record.headline.map((part) => part.text).join("")).toBe(
      "Toxtricity evolved from Toxel.",
    );
  });

  it("gives the medallion every type of a form on the roster", () => {
    const typeSlugsByFormId = getPlayMomentTypeSlugsByFormId([
      {
        form_id: 2,
        primaryType: { slug: "electric" },
        secondaryType: { slug: "poison" },
      },
      { form_id: null, primaryType: { slug: "grass" }, secondaryType: null },
    ]);

    expect(
      getPlayMomentRecord(evolution, { typeSlugsByFormId }).medallion,
    ).toMatchObject({ kind: "pokemon", typeSlugs: ["electric", "poison"] });
  });

  it("fades a retired Pokémon and keeps the note that came with it", () => {
    const record = getPlayMomentRecord(
      event({
        body: "Rested after Hammerlocke.",
        event_type_slug: "pokemon_retired",
        pokemon_refs: [
          { role: "subject", species_name: "Boltund", slug: "boltund" },
        ],
        title: "Retired Boltund",
      }),
    );

    expect(record.faded).toBe(true);
    expect(record.description).toBe("Rested after Hammerlocke.");
  });

  it("falls back to the event's icon without art and drops a body that repeats the title", () => {
    const record = getPlayMomentRecord(
      event({
        body: "Added Pikachu",
        event_type_slug: "pokemon_added",
        pokemon_refs: [{ role: "subject", species_name: "Pikachu" }],
        title: "Added Pikachu",
      }),
    );

    expect(record.medallion.kind).toBe("status");
    expect(record.description).toBeNull();
  });
});

describe("getPlayMomentRecord for other moments", () => {
  it("gives a gym milestone its badge, a trophy gold and the rest calm blue", () => {
    const milestone = event({
      event_type_name: "Milestone completed",
      event_type_slug: "story_milestone",
      milestone_id: 7,
      title: "Water Badge",
    });

    expect(
      getPlayMomentRecord(milestone, {
        badgeByMilestoneId: new Map([
          [
            7,
            {
              imageUrl: "https://assets.test/badges/cascade-badge.webp",
              type: "water",
            },
          ],
        ]),
      }).medallion,
    ).toEqual({
      imageUrl: "https://assets.test/badges/cascade-badge.webp",
      kind: "badge",
      type: "water",
    });
    expect(
      getPlayMomentRecord(milestone, { trophyMilestoneIds: new Set([7]) })
        .medallion.kind,
    ).toBe("gold");
    expect(getPlayMomentRecord(milestone).medallion.kind).toBe("calm");
    expect(getPlayMomentRecord(milestone).label).toBe("Story");
  });

  it("draws a note warm and quotes its title as the line", () => {
    const record = getPlayMomentRecord(
      event({ event_type_slug: "journal_note", title: "Saved before Leon" }),
    );

    expect(record.medallion.kind).toBe("note");
    expect(record.label).toBe("Note");
    expect(record.headline).toEqual([{ text: "“Saved before Leon”" }]);
  });

  it("explains a note with what its quoted title leaves out", () => {
    const short = event({
      body: "Saved before Leon\nBring Full Restores.",
      event_type_slug: "journal_note",
      title: "Saved before Leon",
    });
    const clipped = event({
      body: "A very long first line that keeps going",
      event_type_slug: "journal_note",
      title: "A very long first…",
    });

    expect(getPlayMomentRecord(short).description).toBe("Bring Full Restores.");
    /* A title cut short leaves the whole note, never a tail mid-sentence. */
    expect(getPlayMomentRecord(clipped).description).toBe(
      "A very long first line that keeps going",
    );
    expect(
      getPlayMomentRecord(
        event({ event_type_slug: "journal_note", title: "Just this" }),
      ).description,
    ).toBeNull();
    /* A first line that ends in "…" of its own is still the whole line. */
    expect(
      getPlayMomentRecord(
        event({
          body: "Wait for it…\nBring Full Restores.",
          event_type_slug: "journal_note",
          title: "Wait for it…",
        }),
      ).description,
    ).toBe("Bring Full Restores.");
  });

  it("describes a milestone with its own description unless the player wrote one", () => {
    const milestone = event({
      event_type_slug: "story_milestone",
      milestone_description: "Defeat Brock and receive the Boulder Badge.",
      title: "Boulder Badge",
    });

    expect(getPlayMomentRecord(milestone).description).toBe(
      "Defeat Brock and receive the Boulder Badge.",
    );
    expect(
      getPlayMomentRecord({ ...milestone, body: "Took three tries." })
        .description,
    ).toBe("Took three tries.");
  });

  it("says what a milestone was about: who you beat, by its rule or in the words saved with it", () => {
    const lance = {
      name: "Lance",
      pokemon: null,
      portraitUrl: "https://assets.test/trainers/lance.webp",
      role: "champion",
      typeSlug: "dragon" as const,
    };
    const context = {
      milestoneById: new Map([
        [
          9,
          {
            badgeName: null,
            choice: null,
            historyTitle: null,
            kind: "Champion",
            name: "Pokémon League",
            opponents: [lance],
            place: "Indigo Plateau",
            slug: "pokemon-league",
            typeSlug: "champion",
          },
        ],
      ]),
      trophyMilestoneIds: new Set([9]),
    };
    const league = event({
      event_type_slug: "story_milestone",
      milestone_description: "Beat the Elite Four and Champion Lance.",
      milestone_id: 9,
      milestone_name: "Pokémon League",
      title: "Pokémon League",
    });
    const record = getPlayMomentRecord(league, context);

    expect(record.headline).toEqual([{ text: "Beat Champion Lance" }]);
    /* The League is a trophy, not the Champion you beat there. */
    expect(record.medallion).toEqual({
      icon: appIcons.milestones.champion,
      kind: "gold",
    });
    expect(record.milestone).toMatchObject({
      gameText: "Beat the Elite Four and Champion Lance.",
      note: null,
      place: "Indigo Plateau",
      team: [],
    });
    /* Words the app saved with the moment stay: the partner's own line. */
    expect(
      getPlayMomentRecord({ ...league, title: "Bulbasaur chose you" }, context)
        .headline,
    ).toEqual([{ text: "Bulbasaur chose you" }]);
  });

  it("shows the Pokémon you chose on a choice's moment", () => {
    const totodile = {
      imageUrl: "https://assets.test/pokemon/totodile.webp",
      name: "Totodile",
      typeSlugs: ["water" as const],
    };
    const record = getPlayMomentRecord(
      event({
        event_type_slug: "story_milestone",
        milestone_id: 3,
        title: "Totodile chose you",
      }),
      {
        milestoneById: new Map([
          [
            3,
            {
              badgeName: null,
              choice: { label: "Totodile", pokemon: totodile },
              historyTitle: null,
              kind: "Decision",
              name: "Choose Starter",
              opponents: [],
              place: "Professor Elm's Laboratory",
              slug: "choose-starter",
              typeSlug: "decision",
            },
          ],
        ]),
      },
    );

    expect(record.medallion).toEqual({
      imageUrl: totodile.imageUrl,
      kind: "pokemon",
      name: "Totodile",
      typeSlugs: ["water"],
    });
  });

  it("gives every milestone its facts, and no other moment", () => {
    expect(
      getPlayMomentRecord(event({ event_type_slug: "story_milestone" }))
        .milestone,
    ).toMatchObject({ opponents: [], team: [] });
    expect(getPlayMomentRecord(evolution).milestone).toBeNull();
  });

  it("writes a status change as a sentence, with nothing under it", () => {
    const record = getPlayMomentRecord(
      event({ event_type_slug: "status_change", title: "Paused" }),
    );

    expect(record.headline).toEqual([{ text: "Marked as Paused." }]);
    expect(record.description).toBeNull();
  });

  it("puts no filler under a team moment", () => {
    expect(getPlayMomentRecord(evolution).description).toBeNull();
  });

  it("keeps an unknown moment on the neutral fallback", () => {
    const record = getPlayMomentRecord(
      event({ event_type_slug: "future_event" }),
    );

    expect(record.label).toBe("Timeline event");
    expect(record.medallion.kind).toBe("status");
  });

  it("shows the replacement in a replaced moment", () => {
    const record = getPlayMomentRecord(
      event({
        event_type_slug: "pokemon_replaced",
        pokemon_refs: [
          { role: "replaced", species_name: "Wooloo", slug: "wooloo" },
          { role: "replacement", species_name: "Eevee", slug: "eevee" },
        ],
      }),
    );

    expect(record.medallion).toMatchObject({
      imageUrl: "https://assets.test/pokemon/home/md/eevee.webp",
    });
  });
});

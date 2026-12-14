import type { HomeActivityDay } from "@/modules/mainline/features/home/data/home-activity-model";
import type {
  HomeActivity,
  HomeMoment,
} from "@/modules/mainline/features/home/types";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

/*
 * A day of the activity history for the day's tip and sheet tests: moments
 * in two Plays, and what Red run knows about its medallions.
 */
export const plays = {
  blue: { gameName: "Pokémon Blue", playName: "Blue Nuzlocke" },
  red: { gameName: "Pokémon Red", playName: "Red run" },
};

export const moment = (
  id: string,
  playId: keyof typeof plays,
  time: string,
  fields: Partial<Record<string, unknown>>,
): HomeMoment => ({
  coverImageUrl: null,
  event: {
    body: null,
    created_at: `2026-11-18T${time}:00Z`,
    event_id: id,
    event_type_name: null,
    happened_at: null,
    milestone_id: null,
    play_id: playId,
    pokemon_refs: [],
    timeline_order: 0,
    title: null,
    ...fields,
  } as unknown as MainlinePlayTimelineEvent,
  gameSlug: null,
  ...plays[playId],
});

export const caught = moment("caught", "red", "09:00", {
  event_type_slug: "pokemon_added",
  pokemon_refs: [
    {
      form_id: 25,
      image_url: "https://assets.test/pikachu.webp",
      role: "subject",
      slug: "pikachu",
      species_name: "Pikachu",
    },
  ],
});
export const badge = moment("badge", "red", "11:00", {
  event_type_slug: "story_milestone",
  milestone_id: 3,
  milestone_name: "Boulder Badge",
  title: "Boulder Badge",
});
export const note = moment("note", "blue", "10:00", {
  event_type_slug: "journal_note",
  title: "Lost Rattata to a crit",
});

export const day = (moments: HomeMoment[]): HomeActivityDay => ({
  count: moments.length,
  day: "2026-11-18",
  future: false,
  level: 2,
  moments,
});

/* What Red run knows: Brock's badge and Pikachu's type. */
export const contextByPlayId = {
  red: {
    badgeByMilestoneId: [
      [
        3,
        {
          imageUrl: "https://assets.test/badges/boulder-badge.webp",
          type: "rock",
        },
      ],
    ],
    milestoneById: [],
    trophyMilestoneIds: [],
    typeSlugsByFormId: [[25, ["electric"]]],
  },
} satisfies HomeActivity["contextByPlayId"];

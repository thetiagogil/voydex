import {
  getPlayMomentTeamLine,
  type PlayMomentTextPart,
} from "@/modules/mainline/features/plays/shared/data/play-moment-team-line";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getMilestoneMedallion } from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import type { MedallionContent } from "@/modules/mainline/features/plays/shared/components/medallion";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { appIcons, type AppIconComponent } from "@/shared/components/app-icon";

/*
 * One recorded moment of a Play, the same wherever moments show (Overview's
 * recent moments, Team history): what kind, the line, the note that came
 * with it and one medallion.
 */
export type PlayMomentRecord = {
  description: string | null;
  /*
   * The description is the game's own words (a milestone's), not the
   * player's: a phone may cut it to two lines, as Story says it whole.
   */
  descriptionIsGameText?: boolean;
  /* Retired and removed Pokémon wear a faded medallion. */
  faded: boolean;
  headline: PlayMomentTextPart[];
  label: string;
  medallion: MedallionContent;
};

/*
 * What a moment's medallion can know beyond the event: a gym's (or Alola
 * trial's) badge, and the types of the forms on the team (event Pokémon carry
 * no type).
 */
export type PlayMomentContext = {
  badgeByMilestoneId?: ReadonlyMap<number, MilestoneBadge>;
  /* Milestones that are trophies (the League, trials), in gold. */
  trophyMilestoneIds?: ReadonlySet<number>;
  typeSlugsByFormId?: ReadonlyMap<number, readonly PokemonTypeSlug[]>;
};

/*
 * The same context as plain entries, so a Server Component can hand it to a
 * Client Component.
 */
export type PlayMomentContextEntries = {
  badgeByMilestoneId: [number, MilestoneBadge][];
  trophyMilestoneIds: number[];
  typeSlugsByFormId: [number, PokemonTypeSlug[]][];
};

export const toPlayMomentContext = (
  entries: PlayMomentContextEntries,
): PlayMomentContext => ({
  badgeByMilestoneId: new Map(entries.badgeByMilestoneId),
  trophyMilestoneIds: new Set(entries.trophyMilestoneIds),
  typeSlugsByFormId: new Map(entries.typeSlugsByFormId),
});

/* The types of the forms on a team, for moment medallions. */
export const getPlayMomentTypeSlugsByFormId = (
  members: readonly {
    form_id: number | null;
    primaryType: { slug: string } | null;
    secondaryType: { slug: string } | null;
  }[],
): ReadonlyMap<number, readonly PokemonTypeSlug[]> => {
  const typeSlugsByFormId = new Map<number, PokemonTypeSlug[]>();

  for (const member of members) {
    const typeSlugs = [member.primaryType, member.secondaryType].flatMap(
      (type) => (type && isPokemonTypeSlug(type.slug) ? [type.slug] : []),
    );

    if (member.form_id !== null && typeSlugs.length) {
      typeSlugsByFormId.set(member.form_id, typeSlugs);
    }
  }

  return typeSlugsByFormId;
};

const teamEventTypeSlugs = new Set([
  "pokemon_added",
  "pokemon_evolved",
  "pokemon_form_changed",
  "pokemon_moved",
  "pokemon_removed",
  "pokemon_replaced",
  "pokemon_retired",
  "pokemon_returned",
  "pokemon_updated",
]);

const fadedEventTypes = new Set(["pokemon_removed", "pokemon_retired"]);

type OtherMomentKind = {
  icon: AppIconComponent;
  /* The kind in one word, as History's filters name it. */
  label: string | null;
  medallion: "milestone" | "note" | "status";
};

const otherMomentKinds: Record<string, OtherMomentKind> = {
  hall_of_fame: {
    icon: appIcons.milestones.hallOfFame,
    label: "Story",
    medallion: "milestone",
  },
  journal_note: {
    icon: appIcons.actions.edit,
    label: "Note",
    medallion: "note",
  },
  status_change: {
    icon: appIcons.product.journey,
    label: "Status",
    medallion: "status",
  },
  story_milestone: {
    icon: appIcons.milestones.story,
    label: "Story",
    medallion: "milestone",
  },
};

const unknownMomentKind: OtherMomentKind = {
  icon: appIcons.product.event,
  label: null,
  medallion: "status",
};

/* What the player wrote with a moment, unless it only repeats the title. */
const getDescription = (event: MainlinePlayTimelineEvent) => {
  const body = event.body?.trim();

  return body && body !== event.title?.trim() ? body : null;
};

/*
 * A note keeps its full text as the body when the title can't hold it all;
 * under the quoted title it reads on from where the title stops.
 */
const getNoteRest = (event: MainlinePlayTimelineEvent) => {
  const body = getDescription(event);
  const title = event.title?.trim().replace(/…$/, "") ?? "";

  if (!body || !title || !body.startsWith(title)) {
    return body;
  }

  return body.slice(title.length).trim() || null;
};

/*
 * Under each kind of moment: a milestone's own description from the game
 * data, a note's text past its first line, and otherwise only what the
 * player wrote with it. Never filler.
 */
const getOtherDescription = (event: MainlinePlayTimelineEvent) => {
  switch (event.event_type_slug) {
    case "journal_note":
      return getNoteRest(event);
    case "story_milestone":
      /* What the player wrote with the moment, else the game's own words. */
      return (
        getDescription(event) ?? event.milestone_description?.trim() ?? null
      );
    default:
      return getDescription(event);
  }
};

/* A status change reads as a sentence: "Marked as Paused." */
const getOtherHeadline = (eventTypeSlug: string, line: string) => {
  switch (eventTypeSlug) {
    case "journal_note":
      /* A note reads as what you wrote, in quotes (v3 `.is-note`). */
      return `“${line}”`;
    case "status_change":
      return `Marked as ${line}.`;
    default:
      return line;
  }
};

/*
 * A Team moment wears the Pokémon it left on the team (what it evolved or
 * changed into, or its replacement) on its type's tint when the team knows
 * that form; without art it falls back to the moment's icon. A milestone
 * wears its badge, or gold; a note is warm; anything else is neutral.
 */
export const getPlayMomentRecord = (
  event: MainlinePlayTimelineEvent,
  context: PlayMomentContext = {},
): PlayMomentRecord => {
  const eventTypeSlug = event.event_type_slug ?? "";

  if (teamEventTypeSlugs.has(eventTypeSlug)) {
    const line = getPlayMomentTeamLine(event);
    const { formId, imageUrl, name } = line.outcome;
    const typeSlugs =
      formId === null ? [] : (context.typeSlugsByFormId?.get(formId) ?? []);

    return {
      description: getDescription(event),
      faded: fadedEventTypes.has(eventTypeSlug),
      headline: line.text,
      /* The kind, as History's filters name it; the line says what happened. */
      label: "Team",
      medallion: imageUrl
        ? {
            imageUrl,
            kind: "pokemon",
            name,
            typeSlugs,
          }
        : { icon: line.icon, kind: "status" },
    };
  }

  const kind = otherMomentKinds[eventTypeSlug] ?? unknownMomentKind;
  const badge =
    event.milestone_id === null
      ? undefined
      : context.badgeByMilestoneId?.get(event.milestone_id);
  const medallion: MedallionContent =
    kind.medallion === "milestone"
      ? getMilestoneMedallion({
          badge,
          icon: kind.icon,
          isTrophy:
            eventTypeSlug === "hall_of_fame" ||
            (event.milestone_id !== null &&
              Boolean(context.trophyMilestoneIds?.has(event.milestone_id))),
        })
      : { icon: kind.icon, kind: kind.medallion };

  const label = kind.label ?? event.event_type_name ?? "Timeline event";
  const line = event.title ?? event.milestone_name ?? label;

  const description = getOtherDescription(event);

  return {
    description,
    descriptionIsGameText:
      description !== null &&
      eventTypeSlug === "story_milestone" &&
      !getDescription(event),
    faded: false,
    headline: [{ text: getOtherHeadline(eventTypeSlug, line) }],
    label,
    medallion,
  };
};

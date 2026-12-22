import {
  getPlayMomentTeamLine,
  type PlayMomentTextPart,
} from "@/modules/mainline/features/plays/shared/data/play-moment-team-line";
import {
  getMomentMilestoneSubject,
  getMomentMilestoneTitle,
  type MomentMilestone,
} from "@/modules/mainline/features/plays/shared/data/play-moment-milestones";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import {
  parsePlayTeamSnapshot,
  type PlayTeamSnapshotMember,
} from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import {
  getMilestoneIcon,
  getMilestoneMedallion,
} from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import type { MedallionContent } from "@/modules/mainline/features/plays/shared/components/medallion";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import {
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";

/*
 * One recorded moment of a Play, the same wherever moments show (Overview's
 * recent moments, Team history): what kind, the line, the note that came
 * with it and one medallion.
 */
export type PlayMomentRecord = {
  /*
   * What explains it, which its card opens in a tip: the player's own words,
   * a note's full text or a milestone's description from the game.
   */
  description: string | null;
  /* Retired and removed Pokémon wear a faded medallion. */
  faded: boolean;
  headline: PlayMomentTextPart[];
  label: string;
  medallion: MedallionContent;
  /*
   * What a milestone's tip shows beyond its title: who you battled, what
   * you earned and chose, your team then, your note and the game's own
   * text. Null for any other moment.
   */
  milestone: MilestoneMomentFacts | null;
};

export type MilestoneMomentFacts = MomentMilestone & {
  /* The game's own words for it, shown last. */
  gameText: string | null;
  /* What the player wrote with it. */
  note: string | null;
  /* The team saved with it, when one was. */
  team: PlayTeamSnapshotMember[];
};

/*
 * What a moment's medallion can know beyond the event: a gym's (or Alola
 * trial's) badge, and the types of the forms on the team (event Pokémon carry
 * no type).
 */
export type PlayMomentContext = {
  badgeByMilestoneId?: ReadonlyMap<number, MilestoneBadge>;
  /* Who you battled, the choice you made, its kind and place. */
  milestoneById?: ReadonlyMap<number, MomentMilestone>;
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
  milestoneById: [number, MomentMilestone][];
  trophyMilestoneIds: number[];
  typeSlugsByFormId: [number, PokemonTypeSlug[]][];
};

export const toPlayMomentContext = (
  entries: PlayMomentContextEntries,
): PlayMomentContext => ({
  badgeByMilestoneId: new Map(entries.badgeByMilestoneId),
  milestoneById: new Map(entries.milestoneById),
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

/* A milestone the game data can't tell more about: its tip says its text. */
const emptyMomentMilestone: MomentMilestone = {
  badgeName: null,
  choice: null,
  historyTitle: null,
  kind: null,
  name: null,
  opponents: [],
  place: null,
  slug: null,
  typeSlug: null,
};

/* What the player wrote with a moment, unless it only repeats the title. */
const getDescription = (event: MainlinePlayTimelineEvent) => {
  const body = event.body?.trim();

  return body && body !== event.title?.trim() ? body : null;
};

/*
 * What a note's tip shows under its quoted title. A title that is the
 * note's whole first line leaves the lines after it. A title cut short
 * leaves the full text, so the tip never starts mid-sentence.
 */
const getNoteRest = (event: MainlinePlayTimelineEvent) => {
  const body = getDescription(event);
  const title = event.title?.trim() ?? "";

  if (!body || !title || body.split("\n", 1)[0].trim() !== title) {
    return body;
  }

  return body.slice(title.length).trim() || null;
};

/*
 * What each kind of moment's tip explains: a milestone's own description
 * from the game data, a note's text past its title, and otherwise only what
 * the player wrote with it. Never filler.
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
      milestone: null,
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
  const milestone =
    kind.medallion === "milestone" && event.milestone_id !== null
      ? (context.milestoneById?.get(event.milestone_id) ?? null)
      : null;
  const medallion: MedallionContent =
    kind.medallion === "milestone"
      ? getMilestoneMedallion({
          badge,
          /* Its type's icon, as Story shows it: the League's crown. */
          icon: getMilestoneIcon(milestone?.typeSlug ?? ""),
          isTrophy:
            event.milestone_id !== null &&
            Boolean(context.trophyMilestoneIds?.has(event.milestone_id)),
          /*
           * The moment is what happened: "Totodile chose you" shows
           * Totodile, where Story keeps the choice's own mark beside it.
           */
          subject: milestone?.choice?.pokemon
            ? { kind: "pokemon", pokemon: milestone.choice.pokemon }
            : getMomentMilestoneSubject(milestone ?? undefined),
        })
      : { icon: kind.icon, kind: kind.medallion };

  const label = kind.label ?? event.event_type_name ?? "Timeline event";
  /*
   * A milestone says what you did ("Beat Champion Leon"). A moment saved
   * with words of its own keeps them: the partner you started with reads
   * "Bulbasaur chose you", as the app wrote it that day.
   */
  const ownTitle = event.title?.trim();
  const actionTitle =
    !ownTitle || ownTitle === event.milestone_name?.trim()
      ? getMomentMilestoneTitle(milestone)
      : null;
  const line = actionTitle ?? event.title ?? event.milestone_name ?? label;

  const description = getOtherDescription(event);

  return {
    description,
    faded: false,
    headline: [{ text: getOtherHeadline(eventTypeSlug, line) }],
    label,
    medallion,
    milestone:
      kind.medallion === "milestone"
        ? {
            ...(milestone ?? emptyMomentMilestone),
            gameText: event.milestone_description?.trim() || null,
            note: getDescription(event),
            team: parsePlayTeamSnapshot(
              event.team_snapshots,
              Object.fromEntries(context.typeSlugsByFormId ?? []),
            ),
          }
        : null,
  };
};

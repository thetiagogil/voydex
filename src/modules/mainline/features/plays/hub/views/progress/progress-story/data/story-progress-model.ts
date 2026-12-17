import {
  compareMilestoneCategories,
  compareMilestonesInCategory,
  isBlockingPrerequisiteKind,
  isChoiceMilestone,
  numberJourneyMilestones,
  pickNextMilestone,
} from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { getMilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import {
  parsePlayTeamSnapshot,
  type PlayTeamSnapshotMember,
} from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

import type {
  MainlinePlayProgressStoryData,
  StoryChapterKind,
  StoryDecisionOption,
  StoryMilestone,
  StoryMilestoneIncompletionImpact,
  StoryMilestonePrerequisite,
  StoryMilestoneRef,
  StoryPlace,
  StoryProgressModel,
  StoryScope,
  StorySection,
} from "../types";
import { buildStoryStamps } from "./story-stamps";

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord => {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
};

const toFiniteNumber = (value: unknown, fallback = 0) => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const toStringValue = (value: unknown) => {
  return typeof value === "string" && value.trim() ? value : null;
};

/* The forms a milestone's own beat hands over, from its Pokémon refs (#548). */
const parseHandoverFormIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.flatMap((ref) =>
        isRecord(ref) &&
        ref.relation_kind === "handover" &&
        typeof ref.form_id === "number"
          ? [ref.form_id]
          : [],
      )
    : [];

const parseDecisionOptions = (
  value: unknown,
  formSlugByFormId: Map<number, string | null>,
  formTypeSlugs: Readonly<Record<number, readonly string[]>>,
): StoryDecisionOption[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((option) => {
    if (!isRecord(option)) {
      return [];
    }

    const id = toFiniteNumber(option.decision_option_id, Number.NaN);
    const label = toStringValue(option.label);
    const formId = toFiniteNumber(option.pokemon_form_id, Number.NaN);
    const formName = toStringValue(option.pokemon_form_name);
    const speciesName = toStringValue(option.pokemon_species_name);
    const formSlug = formSlugByFormId.get(formId) ?? null;

    return Number.isFinite(id) && label
      ? [
          {
            formId: Number.isFinite(formId) ? formId : null,
            id,
            imageUrl:
              speciesName && formSlug
                ? getPokemonFormImageUrl({
                    name: formName ?? speciesName,
                    slug: formSlug,
                  })
                : null,
            label,
            speciesName,
            typeSlugs: Number.isFinite(formId)
              ? (formTypeSlugs[formId] ?? [])
              : [],
          },
        ]
      : [];
  });
};

const parsePrerequisites = (
  value: unknown,
  completedMilestoneIds: Set<number>,
): StoryMilestonePrerequisite[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((prerequisite) => {
    if (!isRecord(prerequisite)) {
      return [];
    }

    const id = toFiniteNumber(
      prerequisite.prerequisite_milestone_id,
      Number.NaN,
    );
    const name = toStringValue(prerequisite.prerequisite_milestone_name);
    const kindSlug =
      toStringValue(prerequisite.prerequisite_kind_slug) ?? "suggested";

    return Number.isFinite(id) && name
      ? [
          {
            completed: completedMilestoneIds.has(id),
            id,
            kindSlug,
            name,
          },
        ]
      : [];
  });
};

const isBlockingPrerequisite = (prerequisite: StoryMilestonePrerequisite) =>
  isBlockingPrerequisiteKind(prerequisite.kindSlug);

const chapterKinds: StoryChapterKind[] = [
  "main-story",
  "post-game",
  "side-content",
];

/* A chapter with no kind recorded reads as side content when its slug says so, else main story. */
const toChapterKind = (value: unknown, slug: string): StoryChapterKind =>
  chapterKinds.find((kind) => kind === value) ??
  (slug === "side-content" ? "side-content" : "main-story");

const emptyIncompletionImpact = (): StoryMilestoneIncompletionImpact => ({
  affectedMilestones: [],
  decisionCount: 0,
  historyEventCount: 0,
  noteCount: 0,
  snapshotCount: 0,
});

const toRef = ({ id, name }: StoryMilestone): StoryMilestoneRef => ({
  id,
  name,
});

/*
 * What marking milestones incomplete removes: them and every recorded
 * milestone that depends on them through a hard prerequisite, as the
 * database's correction does.
 */
const getIncompletionImpact = (
  milestones: StoryMilestone[],
  dependentsByPrerequisiteId: Map<number, StoryMilestone[]>,
  rootIds: number[],
): StoryMilestoneIncompletionImpact => {
  const dependentClosure = new Set<number>(rootIds);
  const pendingIds = [...rootIds];

  while (pendingIds.length) {
    const prerequisiteId = pendingIds.shift();

    if (prerequisiteId === undefined) {
      continue;
    }

    for (const dependent of dependentsByPrerequisiteId.get(prerequisiteId) ??
      []) {
      if (dependentClosure.has(dependent.id)) {
        continue;
      }

      dependentClosure.add(dependent.id);
      pendingIds.push(dependent.id);
    }
  }

  const affectedMilestones = milestones.filter(
    (candidate) => candidate.isCompleted && dependentClosure.has(candidate.id),
  );

  return {
    affectedMilestones: affectedMilestones.map(toRef),
    decisionCount: affectedMilestones.filter(
      (affectedMilestone) =>
        affectedMilestone.selectedDecisionId !== null ||
        Boolean(affectedMilestone.selectedDecisionLabel?.trim()),
    ).length,
    historyEventCount: affectedMilestones.filter(
      (affectedMilestone) => affectedMilestone.hasHistoryEvent,
    ).length,
    noteCount: affectedMilestones.filter((affectedMilestone) =>
      Boolean(affectedMilestone.notes?.trim()),
    ).length,
    snapshotCount: affectedMilestones.filter(
      (affectedMilestone) => affectedMilestone.snapshotCount > 0,
    ).length,
  };
};

const addIncompletionImpacts = (milestones: StoryMilestone[]) => {
  const dependentsByPrerequisiteId = new Map<number, StoryMilestone[]>();

  for (const milestone of milestones) {
    for (const prerequisite of milestone.blockingPrerequisites) {
      const dependents = dependentsByPrerequisiteId.get(prerequisite.id) ?? [];
      dependents.push(milestone);
      dependentsByPrerequisiteId.set(prerequisite.id, dependents);
    }
  }

  for (const milestone of milestones) {
    milestone.incompletionImpact = getIncompletionImpact(
      milestones,
      dependentsByPrerequisiteId,
      [milestone.id],
    );
    milestone.incompletionImpactWithLater = milestone.laterRecorded.length
      ? getIncompletionImpact(milestones, dependentsByPrerequisiteId, [
          milestone.id,
          ...milestone.laterRecorded.map(({ id }) => id),
        ])
      : milestone.incompletionImpact;
  }
};

/*
 * One journey's numbers, and what each milestone can record or clear with
 * it: in a linear story, the required ones and choices before it still open and the
 * recorded ones after it. An open-world story offers neither.
 */
const addJourneyPositions = (scope: StoryScope) => {
  const milestones = scope.sections.flatMap((section) => section.milestones);
  const { sequences } = numberJourneyMilestones(
    milestones,
    (milestone) => milestone.isRequired,
  );

  milestones.forEach((milestone, index) => {
    milestone.sequence = sequences[index] ?? null;

    if (scope.isOpenWorld) {
      return;
    }

    milestone.earlierToRecord = milestones
      .slice(0, index)
      .filter(
        (earlier) =>
          !earlier.isCompleted &&
          (earlier.isRequired || isChoiceMilestone(earlier.typeSlug)),
      )
      .map(toRef);
    milestone.laterRecorded = milestones
      .slice(index + 1)
      .filter((later) => later.isCompleted)
      .map(toRef);
  });
};

/* What to record next, by the rule Overview and Plays use too. */
const findNextMilestone = (milestones: StoryMilestone[]) =>
  pickNextMilestone(milestones, (milestone) => ({
    ...milestone,
    isChoice: isChoiceMilestone(milestone.typeSlug),
  }));

/* Its place, or null where the milestone has none. */
const toPlace = (id: unknown, name: unknown): StoryPlace | null => {
  const placeId = toFiniteNumber(id, Number.NaN);
  const placeName = toStringValue(name);

  return Number.isFinite(placeId) && placeName
    ? { id: placeId, name: placeName }
    : null;
};

export const buildStoryProgressModel = ({
  badgeTypes,
  categories,
  decisionForms,
  formTypeSlugs,
  milestones,
  placePokemon,
  snapshotEvents,
  steps,
  subjects,
}: MainlinePlayProgressStoryData): StoryProgressModel => {
  const subjectByMilestoneId = new Map(subjects);
  const completedMilestoneIds = new Set(
    milestones
      .filter((milestone) => milestone.is_completed)
      .map((milestone) => toFiniteNumber(milestone.milestone_id))
      .filter((id) => id > 0),
  );
  const formSlugByDecisionFormId = new Map(
    decisionForms.map((form) => [form.id, form.slug]),
  );
  const badgeTypeSlugById = new Map(
    badgeTypes.map((type) => [type.id, type.slug]),
  );
  const snapshotMembersByMilestoneId = new Map<
    number,
    PlayTeamSnapshotMember[]
  >();

  for (const event of snapshotEvents) {
    const milestoneId = toFiniteNumber(event.milestone_id, Number.NaN);

    if (
      Number.isFinite(milestoneId) &&
      !snapshotMembersByMilestoneId.has(milestoneId)
    ) {
      snapshotMembersByMilestoneId.set(
        milestoneId,
        parsePlayTeamSnapshot(event.team_snapshots, formTypeSlugs),
      );
    }
  }

  const sections = [...categories]
    .filter((category) => toFiniteNumber(category.milestone_count) > 0)
    .sort(compareMilestoneCategories)
    .map<StorySection>((category) => {
      const categoryId = toFiniteNumber(category.category_id);
      const trackMilestones = milestones
        .filter(
          (milestone) =>
            toFiniteNumber(milestone.category_id) === categoryId &&
            toFiniteNumber(milestone.version_group_id) ===
              toFiniteNumber(category.version_group_id),
        )
        .sort(compareMilestonesInCategory)
        .map<StoryMilestone>((milestone) => {
          const prerequisites = parsePrerequisites(
            milestone.prerequisites,
            completedMilestoneIds,
          );
          const blockingPrerequisites = prerequisites.filter(
            isBlockingPrerequisite,
          );
          const isCompleted = Boolean(milestone.is_completed);
          const place = toPlace(milestone.location_id, milestone.location_name);

          return {
            badge: getMilestoneBadge({
              badgeRefs: milestone.badge_refs,
              milestoneTypeSlug: milestone.milestone_type_slug,
              typeSlugById: badgeTypeSlugById,
            }),
            blockingPrerequisites,
            categoryId,
            completedAt: milestone.completed_at,
            decisionOptions: parseDecisionOptions(
              milestone.decision_options,
              formSlugByDecisionFormId,
              formTypeSlugs,
            ),
            description: milestone.description,
            earlierToRecord: [],
            handoverFormIds: parseHandoverFormIds(milestone.pokemon_refs),
            hasHistoryEvent: Boolean(milestone.completion_event_id),
            id: toFiniteNumber(milestone.milestone_id),
            incompletionImpact: emptyIncompletionImpact(),
            incompletionImpactWithLater: emptyIncompletionImpact(),
            isAvailable:
              isCompleted ||
              blockingPrerequisites.every(
                (prerequisite) => prerequisite.completed,
              ),
            isCompleted,
            isRequired: Boolean(milestone.is_required_for_completion),
            laterRecorded: [],
            name: milestone.milestone_name ?? "Unnamed milestone",
            notes: milestone.progress_notes,
            opensAfter:
              prerequisites
                .filter(
                  (prerequisite) => prerequisite.kindSlug === "opens-after",
                )
                .map(({ id, name }) => ({ id, name }))[0] ?? null,
            place,
            prerequisites,
            selectedDecisionId: milestone.selected_decision_option_id ?? null,
            selectedDecisionLabel:
              milestone.selected_decision_option_label ?? null,
            sequence: null,
            snapshotCount: toFiniteNumber(
              milestone.completion_event_team_snapshot_count,
            ),
            snapshotMembers:
              snapshotMembersByMilestoneId.get(
                toFiniteNumber(milestone.milestone_id),
              ) ?? [],
            snapshotPolicySlug: milestone.snapshot_policy_slug ?? "none",
            subject:
              subjectByMilestoneId.get(
                toFiniteNumber(milestone.milestone_id),
              ) ?? null,
            typeName: milestone.milestone_type_name ?? "Story",
            typeSlug: milestone.milestone_type_slug ?? "story",
          };
        });

      const slug = category.category_slug ?? `category-${categoryId}`;

      return {
        chapterKind: toChapterKind(category.chapter_kind, slug),
        completedCount: toFiniteNumber(
          category.completed_required_milestone_count,
        ),
        id: categoryId,
        milestones: trackMilestones,
        name: category.category_name ?? "Story",
        playsInAnyOrder: Boolean(category.plays_in_any_order),
        slug,
        totalCount: toFiniteNumber(category.required_milestone_count),
      };
    });

  const categoryById = new Map(
    categories.map((category) => [
      toFiniteNumber(category.category_id),
      category,
    ]),
  );
  const scopesById = new Map<number, StoryScope>();

  for (const section of sections) {
    const category = categoryById.get(section.id);
    const scopeId = toFiniteNumber(category?.version_group_id);
    const existingScope = scopesById.get(scopeId);

    if (existingScope) {
      existingScope.sections.push(section);
      existingScope.completedCount += section.completedCount;
      existingScope.totalCount += section.totalCount;
      continue;
    }

    const isBase = toFiniteNumber(category?.content_scope_sort_order) === 1;

    scopesById.set(scopeId, {
      completedCount: section.completedCount,
      id: scopeId,
      isOpenWorld: Boolean(category?.is_open_world),
      label: isBase
        ? "Main game"
        : (category?.version_group_name ?? "Main game"),
      nextMilestone: null,
      placePokemon: new Map(
        placePokemon
          .filter((place) => place.version_group_id === scopeId)
          .map((place) => [place.location_id, place.groups]),
      ),
      steps: steps
        .filter((step) => step.version_group_id === scopeId)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((step) => ({
          battleId: step.battle_id,
          id: step.id,
          milestoneId: step.milestone_id,
          note: step.note,
          place: toPlace(step.location_id, step.location_name),
        })),
      sections: [section],
      stamps: null,
      totalCount: section.totalCount,
    });
  }

  const scopes = [...scopesById.values()];

  for (const scope of scopes) {
    addJourneyPositions(scope);
  }

  const orderedMilestones = scopes.flatMap((scope) =>
    scope.sections.flatMap((section) => section.milestones),
  );
  addIncompletionImpacts(orderedMilestones);

  for (const scope of scopes) {
    scope.nextMilestone = findNextMilestone(
      scope.sections.flatMap((section) => section.milestones),
    );
    scope.stamps = buildStoryStamps(scope.sections);
  }

  return {
    nextMilestone: findNextMilestone(orderedMilestones),
    scopes,
  };
};

/* One milestone of the Story model by id, wherever its scope and section. */
export const findStoryMilestone = (
  model: StoryProgressModel,
  milestoneId: number,
): StoryMilestone | null => {
  for (const scope of model.scopes) {
    for (const section of scope.sections) {
      const milestone = section.milestones.find(
        (candidate) => candidate.id === milestoneId,
      );

      if (milestone) {
        return milestone;
      }
    }
  }

  return null;
};

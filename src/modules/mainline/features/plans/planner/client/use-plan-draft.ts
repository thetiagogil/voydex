"use client";

import { useCallback, useEffect, useState } from "react";

import type { TeamStripMember } from "@/modules/mainline/shared/components/team-strip";
import {
  emptyPlanMoveSlots,
  type PlanMember,
} from "@/modules/mainline/features/plans/types";

/* An unsaved new Plan, kept in this browser so it survives a reload. */
export type PlanDraft = {
  expansionVersionGroupIds: number[];
  members: PlanMember[];
  name: string;
  /*
   * How the offer shows it before it is opened, whatever game the Planner is
   * on: its game's name and its Pokémon. Empty in drafts from before.
   */
  preview: TeamStripMember[];
  versionGroupName: string | null;
  /* The version it is for, by its game's slug; null for either. */
  versionGameSlug: string | null;
  versionGroupSlug: string;
};

/* How a draft's Pokémon show in the offer: art, name, slot and types. */
export const toPlanDraftPreview = (
  members: PlanMember[],
  byId: Map<
    number,
    { imageUrl: string | null; name: string; types: { slug: string }[] }
  >,
): TeamStripMember[] =>
  members.flatMap((member) => {
    const pokemon = byId.get(member.formId);
    return pokemon
      ? [
          {
            imageUrl: pokemon.imageUrl,
            name: pokemon.name,
            slot: member.slot,
            typeSlugs: pokemon.types.map((type) => type.slug),
          },
        ]
      : [];
  });

/*
 * One draft per trainer in this browser, so someone else signing in here
 * never sees yours. The old unkeyed draft is removed on sight.
 */
const legacyDraftKey = "voydex.team-planner.draft";
const getDraftKey = (trainerId: string) => `${legacyDraftKey}:${trainerId}`;

/*
 * A saved preview member, as this version draws it. A draft from before
 * every type was kept has its first type alone, and an entry that is not a
 * member at all is left out rather than losing the whole draft.
 */
export const readDraftPreviewMembers = (preview: unknown): TeamStripMember[] =>
  Array.isArray(preview)
    ? preview.flatMap((entry: unknown): TeamStripMember[] => {
        if (!entry || typeof entry !== "object") return [];

        const member = entry as Partial<TeamStripMember> & {
          typeSlug?: string | null;
        };

        return [
          {
            imageUrl: member.imageUrl ?? null,
            name: typeof member.name === "string" ? member.name : "",
            slot: typeof member.slot === "number" ? member.slot : 0,
            typeSlugs: Array.isArray(member.typeSlugs)
              ? member.typeSlugs
              : member.typeSlug
                ? [member.typeSlug]
                : [],
          },
        ];
      })
    : [];

const readDraft = (trainerId: string): PlanDraft | null => {
  try {
    window.localStorage.removeItem(legacyDraftKey);

    const raw = window.localStorage.getItem(getDraftKey(trainerId));

    if (!raw) return null;

    const draft = JSON.parse(raw) as Partial<PlanDraft>;

    return typeof draft.versionGroupSlug === "string" &&
      Array.isArray(draft.members) &&
      draft.members.length
      ? {
          expansionVersionGroupIds: Array.isArray(
            draft.expansionVersionGroupIds,
          )
            ? draft.expansionVersionGroupIds
            : [],
          /* A draft from before moves were planned has none. */
          members: draft.members.map((member) => ({
            ...member,
            moveIds: member.moveIds ?? emptyPlanMoveSlots(),
          })),
          name: typeof draft.name === "string" ? draft.name : "",
          preview: readDraftPreviewMembers(draft.preview),
          versionGroupName:
            typeof draft.versionGroupName === "string"
              ? draft.versionGroupName
              : null,
          /* A draft from before versions is for either. */
          versionGameSlug:
            typeof draft.versionGameSlug === "string"
              ? draft.versionGameSlug
              : null,
          versionGroupSlug: draft.versionGroupSlug,
        }
      : null;
  } catch {
    return null;
  }
};

export const clearPlanDraft = (trainerId: string) => {
  try {
    window.localStorage.removeItem(getDraftKey(trainerId));
  } catch {
    // Storage can be blocked; the draft is only a convenience.
  }
};

/*
 * v3's "Continue your unsaved plan": a new Plan with Pokémon in it is kept in
 * this browser as you build it. Opening the Planner on a blank Plan offers
 * it back; saving or starting fresh forgets it. Saved Plans don't use it.
 */
export const usePlanDraft = ({
  draft,
  enabled,
  trainerId,
}: {
  draft: PlanDraft;
  enabled: boolean;
  trainerId: string;
}) => {
  const [offered, setOffered] = useState<PlanDraft | null>(null);
  const [isOfferChecked, setIsOfferChecked] = useState(false);

  /* Read once, after hydration: the server has no storage. */
  useEffect(() => {
    if (!enabled) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
    setOffered(readDraft(trainerId));
    setIsOfferChecked(true);
  }, [enabled, trainerId]);

  const serialized = JSON.stringify(draft);

  /* Until the offer is answered, the stored draft isn't overwritten. */
  useEffect(() => {
    if (!enabled || !isOfferChecked || offered) return;

    try {
      if (draft.members.length) {
        window.localStorage.setItem(getDraftKey(trainerId), serialized);
      } else {
        window.localStorage.removeItem(getDraftKey(trainerId));
      }
    } catch {
      // Storage can be blocked; the draft is only a convenience.
    }
    // `serialized` stands for `draft`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isOfferChecked, offered, serialized, trainerId]);

  const dismissOffer = useCallback(() => setOffered(null), []);

  return { dismissOffer, offered };
};

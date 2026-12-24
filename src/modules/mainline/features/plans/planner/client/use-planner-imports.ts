"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  usePlanDraft,
  type PlanDraft,
} from "@/modules/mainline/features/plans/planner/client/use-plan-draft";
import {
  takePlanSwitchHandoff,
  writePlanSwitchHandoff,
} from "@/modules/mainline/features/plans/planner/client/plan-switch-handoff";
import {
  newPlanMember,
  toPlannerSlots,
  type PlannerSlots,
} from "@/modules/mainline/features/plans/planner/client/use-planner-team";
import {
  decodePlanShare,
  getPlanSharePath,
  type PlanShare,
} from "@/modules/mainline/features/plans/planner/utils/plan-share-code";
import type { SharedPlan } from "@/modules/mainline/features/plans/shared-team/client/shared-plan-reader";
import type {
  PlannerEmbedding,
  PlanMember,
  PlannerPokemon,
  PlannerVersionGroup,
  PlannerVersionGroupOption,
} from "@/modules/mainline/features/plans/types";

/* The address mark that opens the unsaved Plan on arrival. */
const continueDraftHash = "draft";

const anotherGameMessage =
  "That link is for another game. Switch to its game first, then import it.";
const importedMessage = "Plan imported as a new, unsaved Plan";

const clearAddressHash = () =>
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search,
  );

/* Once a shared team is in, the address keeps only its version or game. */
const clearSharedTeam = () => {
  const query = new URLSearchParams(window.location.search);

  query.delete("team");
  const rest = query.toString();

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${rest ? `?${rest}` : ""}`,
  );
};

/*
 * What can come into the Planner from outside: the unsaved Plan kept in this
 * browser (offered once, continued on its own game) and a shared link's
 * Plan, read from the address on arrival. A new Plan's contents are kept as
 * the draft while you build it.
 */
export const usePlannerImports = ({
  bySlug,
  draft,
  embedding,
  fitToVersionGroup,
  hasSavedPlan,
  onDraftContinued,
  onShareImported,
  setSlots,
  trainerId,
  versionGroup,
  versionGroups,
}: {
  /* By form slug, and by species slug for older links. */
  bySlug: Map<string, PlannerPokemon>;
  /* The Planner's contents now, kept as the draft for a new Plan. */
  draft: PlanDraft;
  /* A page hosts the Planner: another game's draft or share opens in place. */
  embedding?: PlannerEmbedding;
  fitToVersionGroup: (members: PlanMember[]) => PlanMember[];
  hasSavedPlan: boolean;
  onDraftContinued: (draft: PlanDraft) => void;
  onShareImported: (share: Pick<PlanShare, "versionGameSlug">) => void;
  setSlots: (slots: PlannerSlots) => void;
  trainerId: string;
  versionGroup: PlannerVersionGroup;
  /* Every game, to find which one a shared version belongs to. */
  versionGroups: PlannerVersionGroupOption[];
}) => {
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  const { dismissOffer, offered } = usePlanDraft({
    draft,
    enabled: !hasSavedPlan,
    trainerId,
  });
  /* Set when Continue opened the Planner on the draft's own game. */
  const continueOnArrival = useRef(false);

  /*
   * Continue: a draft for this game fills the Planner at once; one for
   * another game opens that game's Planner, which fills itself on arrival
   * (`#draft`), so one tap is enough either way.
   */
  const continueDraft = (draftToOpen: PlanDraft) => {
    if (draftToOpen.versionGroupSlug !== versionGroup.slug) {
      if (embedding) {
        writePlanSwitchHandoff(null, draftToOpen.versionGroupSlug, {
          members: draftToOpen.members,
          name: draftToOpen.name,
          versionGameSlug: draftToOpen.versionGameSlug,
        });
        void embedding
          .onSwitchVersionGroup(draftToOpen.versionGroupSlug)
          .then((opened) => {
            if (!opened) {
              takePlanSwitchHandoff(null, draftToOpen.versionGroupSlug);
            }
          });
        return;
      }

      router.push(
        `${appRoutes.mainlinePlanNew(
          draftToOpen.versionGroupSlug,
          draftToOpen.versionGameSlug ?? undefined,
        )}#${continueDraftHash}`,
      );
      return;
    }

    setSlots(toPlannerSlots(fitToVersionGroup(draftToOpen.members)));
    onDraftContinued(draftToOpen);
    dismissOffer();
  };

  useEffect(() => {
    if (
      offered &&
      continueOnArrival.current &&
      offered.versionGroupSlug === versionGroup.slug
    ) {
      continueOnArrival.current = false;
      continueDraft(offered);
    }
    // Only when the stored draft has been read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offered]);

  const applyShare = (share: PlanShare) => {
    /* A link names its version (older ones only their game). */
    const shareGroupSlug =
      share.versionGroupSlug ??
      versionGroups.find((group) =>
        group.games.some((game) => game.slug === share.versionGameSlug),
      )?.slug;

    if (!shareGroupSlug) {
      toast.error("That link is for a game Voydex doesn't have.");
      return;
    }

    /* A shared Plan always opens as a new one, never over a saved Plan. */
    if (hasSavedPlan || shareGroupSlug !== versionGroup.slug) {
      if (embedding) {
        toast.error(anotherGameMessage);
        return;
      }

      router.push(getPlanSharePath(share));
      return;
    }

    const missing = share.slots.filter(
      (slot) => slot && !bySlug.has(slot.slug),
    ).length;

    setSlots(
      share.slots.map((slot) => {
        const pokemon = slot ? bySlug.get(slot.slug) : undefined;
        return pokemon ? newPlanMember(pokemon) : null;
      }),
    );
    onShareImported(share);
    toast.success(
      missing
        ? `Plan imported. ${missing} Pokémon aren't in ${versionGroup.name}.`
        : importedMessage,
    );
  };

  /*
   * A pasted team link: its team, moves included, as a new unsaved Plan.
   * One for another game, or pasted over a saved Plan, opens on a page of
   * its own.
   */
  const applySharedPlan = ({ game, loss, members, name }: SharedPlan) => {
    const opensElsewhere =
      hasSavedPlan || game.versionGroupSlug !== versionGroup.slug;

    if (opensElsewhere && embedding) {
      toast.error(anotherGameMessage);
      return;
    }

    if (opensElsewhere) {
      writePlanSwitchHandoff(null, game.versionGroupSlug, {
        members,
        name,
        versionGameSlug: game.slug,
      });
      router.push(appRoutes.mainlinePlanNew(game.versionGroupSlug, game.slug));
    } else {
      setSlots(toPlannerSlots(fitToVersionGroup(members)));
      onShareImported({ versionGameSlug: game.slug });
    }

    toast.success(importedMessage, { description: loss ?? undefined });
  };

  /* A shared link's Plan, opened from the address once the page is ready. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address only exists in the browser
    setOrigin(window.location.origin);

    if (hasSavedPlan) return;

    if (window.location.hash === `#${continueDraftHash}`) {
      continueOnArrival.current = true;
      clearAddressHash();
      return;
    }

    /* A link's team is in its address (an older link's after "#plan="). */
    const share = decodePlanShare(
      window.location.search + window.location.hash,
    );

    if (!share) return;

    clearSharedTeam();
    applyShare(share);
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    applyShare,
    applySharedPlan,
    continueDraft,
    dismissOffer,
    offered,
    origin,
  };
};

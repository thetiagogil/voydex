"use client";

import { glideTo } from "@/shared/utils/glide";
import { readVersionGroupOnDevice } from "@/platform/local-db/game-downloads";
import { useLocalRead } from "@/platform/local-db/local-db-context";
import { TextLink } from "@/shared/components/actions/text-link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  takePlanSwitchHandoff,
  writePlanSwitchHandoff,
} from "@/modules/mainline/features/plans/planner/client/plan-switch-handoff";
import {
  clearPlanDraft,
  toPlanDraftPreview,
  type PlanDraft,
} from "@/modules/mainline/features/plans/planner/client/use-plan-draft";
import { usePlannerImports } from "@/modules/mainline/features/plans/planner/client/use-planner-imports";
import { usePlannerReplace } from "@/modules/mainline/features/plans/planner/client/use-planner-replace";
import { usePlanSave } from "@/modules/mainline/features/plans/planner/client/use-plan-save";
import {
  toPlanMembers,
  toPlannerSlots,
  usePlannerTeam,
} from "@/modules/mainline/features/plans/planner/client/use-planner-team";
import {
  getRandomCandidates,
  pickRandomTeam,
  type PlanRandomMode,
} from "@/modules/mainline/features/plans/planner/data/plan-random-team";
import { buildPlanTeamCheck } from "@/modules/mainline/features/plans/planner/data/plan-team-analysis";
import { keepPlannerMembersInGroup } from "@/modules/mainline/features/plans/planner/data/planner-group-members";
import { checkPlannerGameSwitchAction } from "@/modules/mainline/features/plans/planner/client/planner-game-switch-action";
import { PlannerFollowersSection } from "@/modules/mainline/features/plans/planner/sections/planner-followers-section";
import {
  PlannerSwitchDialog,
  type PlannerSwitchPokemon,
} from "@/modules/mainline/features/plans/planner/sections/planner-switch-dialog";
import { PlannerDockSection } from "@/modules/mainline/features/plans/planner/sections/planner-dock-section";
import { PlannerDockedBar } from "@/modules/mainline/features/plans/planner/sections/planner-docked-bar";
import { PlannerDraftOfferSection } from "@/modules/mainline/features/plans/planner/sections/planner-draft-offer-section";
import { PlannerPoolSection } from "@/modules/mainline/features/plans/planner/sections/planner-pool-section";
import {
  matchesPoolFilters,
  type PlannerPoolFilters,
} from "@/modules/mainline/features/plans/planner/data/planner-pool-model";
import { NameDialog } from "@/modules/mainline/shared/components/name-dialog";
import { renamePlanAction } from "@/modules/mainline/features/plans/client/plan-rename-action";
import { PlannerRemoveDialog } from "@/modules/mainline/features/plans/planner/sections/planner-remove-dialog";
import { PlannerShareDialog } from "@/modules/mainline/features/plans/planner/sections/planner-share-dialog";
import { PlannerSlotSheet } from "@/modules/mainline/features/plans/planner/sections/planner-slot-sheet";
import { PlannerTeamCheckSheet } from "@/modules/mainline/features/plans/planner/sections/planner-team-check-sheet";
import { PlannerTopSection } from "@/modules/mainline/features/plans/planner/sections/planner-top-section";
import { PlannerUnlockDialog } from "@/modules/mainline/features/plans/planner/sections/planner-unlock-dialog";
import { toPlannerSlugIndex } from "@/modules/mainline/features/plans/planner/utils/plan-share-code";
import { toTeamShare } from "@/modules/mainline/features/plans/utils/plan-team-share";
import { getTeamSharePath } from "@/modules/mainline/shared/utils/team-share-code";
import {
  clearUnsupportedBuildFields,
  hasPlanMemberDetails,
} from "@/modules/mainline/features/plans/planner/utils/plan-build-fields";
import { untitledPlanName } from "@/modules/mainline/features/plans/planner/utils/plan-save-input";
import type {
  PlannerEmbedding,
  PlanMember,
  PlannerPageData,
  PlannerPokemon,
} from "@/modules/mainline/features/plans/types";
import { PageBand } from "@/shared/components/page/page-band";

type PlannerWorkspaceProps = {
  data: PlannerPageData;
  /* Set when a page hosts the Planner (the Codex): nothing here navigates away. */
  embedding?: PlannerEmbedding;
  /* A new Plan's version, as New Plan's shelf picked it; null for both. */
  initialVersionGameSlug?: string | null;
};

const defaultFilters: PlannerPoolFilters = {
  dex: "",
  fullyEvolved: false,
  query: "",
  type: "",
};

/*
 * The Team Planner (v3 `planner`): pick a version group, build six slots
 * from its Pokédexes, read the Team check and save the Plan. A new Plan is
 * kept in this browser until it is saved; a shared link opens as a new one.
 */
export const PlannerWorkspace = ({
  data,
  embedding,
  initialVersionGameSlug = null,
}: PlannerWorkspaceProps) => {
  const router = useRouter();
  const { context, plan } = data;
  /* Every Pokémon the Planner offers, by form id. */
  const byId = useMemo(
    () => new Map(context.pokemon.map((pokemon) => [pokemon.formId, pokemon])),
    [context.pokemon],
  );
  const bySlug = useMemo(
    () => toPlannerSlugIndex(context.pokemon),
    [context.pokemon],
  );
  const getName = (formId: number) => byId.get(formId)?.name ?? "Pokémon";
  /*
   * Pokémon arriving from another version group (a saved Plan opened in a
   * new one, a draft, a shared link) keep to the ones this group has, and
   * drop the choices it doesn't have.
   */
  const fitToVersionGroup = (planMembers: PlanMember[]) =>
    keepPlannerMembersInGroup(planMembers, context.sections).map((member) =>
      clearUnsupportedBuildFields(member, context.buildFields),
    );
  const team = usePlannerTeam({
    getName,
    initialSlots: toPlannerSlots(fitToVersionGroup(plan?.members ?? [])),
  });
  const [name, setName] = useState(plan?.name ?? "");
  const [expansions, setExpansions] = useState<number[]>(
    plan?.expansionVersionGroupIds ??
      context.versionGroup.expansions.map(
        (expansion) => expansion.versionGroupId,
      ),
  );
  /*
   * The version the Plan is for, by its game's slug. A Plan is for one
   * version: one saved before that for either, or a game opened without
   * one, takes the group's first.
   */
  const savedVersionGameSlug =
    plan?.versionGroupSlug === context.versionGroup.slug
      ? plan.versionGameSlug
      : null;
  const [versionGameSlug, setVersionGameSlug] = useState<string | null>(
    plan ? savedVersionGameSlug : initialVersionGameSlug,
  );
  const firstGame = context.versionGroup.games[0];
  const versionGame =
    context.versionGroup.games.find((game) => game.slug === versionGameSlug) ??
    firstGame;
  const [filters, setFilters] = useState(defaultFilters);
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [openSlot, setOpenSlot] = useState<number | null>(null);
  /* The slot whose filled-in Pokémon waits on "Remove …?". */
  const [confirmRemoveIndex, setConfirmRemoveIndex] = useState<number | null>(
    null,
  );
  const [isCheckOpen, setIsCheckOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  /* A game switch that would change the team, waiting on its confirm. */
  const [pendingSwitch, setPendingSwitch] = useState<{
    changed: PlannerSwitchPokemon[];
    kept: PlanMember[];
    removed: PlannerSwitchPokemon[];
    slug: string;
    versionGameSlug: string;
    versionGroupName: string;
  } | null>(null);
  /*
   * A Plan that Plays follow opens locked: every edit asks to unlock it
   * first, then carries on (see PlannerUnlockDialog).
   */
  const followerCount = plan?.linkedPlayCount ?? 0;
  const [isUnlocked, setIsUnlocked] = useState(followerCount === 0);
  const [pendingEdit, setPendingEdit] = useState<(() => void) | null>(null);
  const askToUnlock = (resume: () => void) => setPendingEdit(() => resume);
  const whenUnlocked =
    <Args extends unknown[]>(action: (...args: Args) => void) =>
    (...args: Args) => {
      if (isUnlocked) {
        action(...args);
        return;
      }

      askToUnlock(() => action(...args));
    };
  const [isCheckingSwitch, startCheckingSwitch] = useTransition();
  /* Until the new game's Planner arrives. */
  const [isOpeningSwitch, startOpeningSwitch] = useTransition();
  const isSwitching = isCheckingSwitch || isOpeningSwitch;
  const { askWhichToReplace, cancelReplace, place, replacing, replacingId } =
    usePlannerReplace({
      byId,
      onCancel: () => setSwapIndex(null),
      putInSlot: team.putInSlot,
    });

  const members = toPlanMembers(team.slots);
  const teamPokemon = members.flatMap((member) => {
    const pokemon = byId.get(member.formId);
    return pokemon ? [pokemon] : [];
  });
  const { coverage, issues, matchups, tip } = buildPlanTeamCheck({
    includedExpansionIds: expansions,
    team: teamPokemon,
    types: context.types,
    versionGame,
    versionGroup: context.versionGroup,
  });
  const slotByFormId = new Map(
    members.map((member) => [member.formId, member.slot]),
  );
  const isFull = members.length === 6;
  const draft: PlanDraft = {
    expansionVersionGroupIds: expansions,
    members,
    name,
    preview: toPlanDraftPreview(members, byId),
    versionGameSlug: versionGame.slug,
    versionGroupName: context.versionGroup.name,
    versionGroupSlug: context.versionGroup.slug,
  };
  const {
    applyShare,
    applySharedPlan,
    continueDraft,
    dismissOffer,
    offered,
    origin,
  } = usePlannerImports({
    bySlug,
    draft,
    embedding,
    fitToVersionGroup,
    hasSavedPlan: Boolean(plan),
    onDraftContinued: (continued) => {
      setName(continued.name);
      setExpansions(continued.expansionVersionGroupIds);
      setVersionGameSlug(continued.versionGameSlug);
    },
    onShareImported: (share) => {
      setIsShareOpen(false);
      /* A link for the game's other version opens on that version. */
      if (
        share.versionGameSlug &&
        context.versionGroup.games.some(
          (game) => game.slug === share.versionGameSlug,
        )
      ) {
        setVersionGameSlug(share.versionGameSlug);
      }
    },
    setSlots: team.setSlots,
    trainerId: data.trainerId,
    versionGroup: context.versionGroup,
    versionGroups: data.versionGroups,
  });
  /* A save downloads a game not on the device yet: online only. */
  const gameOnDevice = useLocalRead(
    `version-group-on-device:${context.versionGroup.id}`,
    () => readVersionGroupOnDevice(context.versionGroup.id),
  );
  const saveNeedsDownload =
    gameOnDevice.status === "ready" && !gameOnDevice.data;
  const { isDetailsOpen, isDirty, isSaving, save, saveAs, setIsDetailsOpen } =
    usePlanSave({
      contents: {
        expansions,
        members,
        name,
        versionGameSlug: versionGame.slug,
        versionGroupSlug: context.versionGroup.slug,
      },
      embedded: Boolean(embedding),
      onSavedRead: (keepsTeam) => {
        if (!plan) return;

        setName(plan.name);

        if (keepsTeam) return;

        team.setSlots(toPlannerSlots(fitToVersionGroup(plan.members)));
        setExpansions(plan.expansionVersionGroupIds);
        setVersionGameSlug(savedVersionGameSlug);
        /* Saved, a followed Plan locks again, but not under an open sheet. */
        if (openSlot === null) setIsUnlocked(followerCount === 0);
      },
      planId: plan?.id ?? null,
      savedAt: plan?.updatedAt ?? null,
      savedContents: plan
        ? {
            expansions: plan.expansionVersionGroupIds,
            members: toPlanMembers(toPlannerSlots(plan.members)),
            name: plan.name,
            /* One saved for either reads as the version it opens on. */
            versionGameSlug:
              plan.versionGroupSlug === context.versionGroup.slug
                ? (plan.versionGameSlug ?? firstGame.slug)
                : plan.versionGameSlug,
            versionGroupSlug: plan.versionGroupSlug,
          }
        : null,
      trainerId: data.trainerId,
    });

  /* Off the team at once, unless you filled in its build: then ask first. */
  const requestRemove = (index: number) => {
    const member = team.slots[index];

    if (member && hasPlanMemberDetails(member)) {
      setConfirmRemoveIndex(index);
      return;
    }

    team.removeSlot(index);
  };

  const pick = (pokemon: PlannerPokemon) => {
    if (swapIndex !== null) {
      team.putInSlot(swapIndex, pokemon);
      setSwapIndex(null);
      return;
    }

    const slot = slotByFormId.get(pokemon.formId);

    /* Tapping one already on the team takes it off; its card opens it. */
    if (slot !== undefined) {
      requestRemove(slot - 1);
      return;
    }

    if (!team.addToNextOpen(pokemon)) {
      askWhichToReplace(pokemon);
    }
  };

  const random = (randomMode: PlanRandomMode) => {
    /* "Random from filters" keeps to the Pokédex shown, too. */
    const candidates = getRandomCandidates({
      byId,
      dex: filters.dex,
      isShown: (pokemon) => matchesPoolFilters(pokemon, filters),
      mode: randomMode,
      sections: context.sections,
    });

    team.applyRandom(
      pickRandomTeam({
        byId,
        candidates,
        mode: randomMode,
        slots: team.slots.map((member) => member?.formId ?? null),
      }),
      byId,
    );
  };

  /* The new game's Planner opens on this team, unsaved edits included. */
  const switchVersionGroup = (
    slug: string,
    kept: PlanMember[],
    nextVersionGameSlug: string,
  ) => {
    writePlanSwitchHandoff(plan?.id ?? null, slug, {
      members: kept,
      name,
      versionGameSlug: nextVersionGameSlug,
    });
    startOpeningSwitch(async () => {
      if (embedding) {
        /* A game that couldn't open takes its hand-over back. */
        if (!(await embedding.onSwitchVersionGroup(slug))) {
          takePlanSwitchHandoff(plan?.id ?? null, slug);
        }

        return;
      }

      router.push(
        plan
          ? appRoutes.mainlinePlan(plan.id, slug)
          : appRoutes.mainlinePlanNew(slug, nextVersionGameSlug),
      );
    });
  };

  /* A switch handed over from the last game: its team, as that game fitted it. */
  useEffect(() => {
    const handoff = takePlanSwitchHandoff(
      plan?.id ?? null,
      context.versionGroup.slug,
    );

    if (!handoff) return;

    team.setSlots(toPlannerSlots(fitToVersionGroup(handoff.members)));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
    setName(handoff.name);
    setVersionGameSlug(handoff.versionGameSlug ?? null);
    dismissOffer();
    // Read once, when the Planner opens in the new game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toSwitchPokemon = (
    formId: number,
    slot: number,
    lost?: readonly string[],
  ): PlannerSwitchPokemon => {
    const pokemon = byId.get(formId);

    return {
      imageUrl: pokemon?.imageUrl ?? null,
      key: `${slot}-${formId}`,
      lost,
      name: pokemon?.name ?? "Pokémon",
      typeSlugs: pokemon?.types.map((type) => type.slug) ?? [],
    };
  };

  /*
   * A Plan with a team always asks before switching game, saying what the
   * new game would change (a Pokémon it doesn't have, or part of a build it
   * doesn't offer); an empty one switches at once.
   */
  /* The path's pick: a version, by its game group's slug and its own. */
  const changeGame = (slug: string, nextVersionGameSlug: string) => {
    if (isSwitching) return;

    /* The other version of the same game: the same Pokémon, nothing to check. */
    if (slug === context.versionGroup.slug) {
      whenUnlocked(setVersionGameSlug)(nextVersionGameSlug);
      return;
    }

    if (!members.length) {
      switchVersionGroup(slug, [], nextVersionGameSlug);
      return;
    }

    startCheckingSwitch(async () => {
      const check = await checkPlannerGameSwitchAction({
        members,
        versionGroupSlug: slug,
      });

      if (check.status === "error") {
        toast.error(check.message);
        return;
      }

      setPendingSwitch({
        changed: check.changed.map((change) =>
          toSwitchPokemon(change.formId, change.slot, change.lost),
        ),
        kept: check.kept,
        removed: members
          .filter((member) => check.removedFormIds.includes(member.formId))
          .map((member) => toSwitchPokemon(member.formId, member.slot)),
        slug,
        versionGameSlug: nextVersionGameSlug,
        versionGroupName: check.versionGroupName,
      });
    });
  };

  /* An empty team has nothing to share yet. */
  const shareLink = members.length
    ? `${origin}${getTeamSharePath(toTeamShare(versionGame.id, members))}`
    : "";

  const band = (
    <PageBand className="flex flex-col gap-6">
      <PlannerTopSection
        canSave={members.length > 0 && isDirty}
        saveNeedsDownload={saveNeedsDownload}
        canEdit={isUnlocked}
        onLockedEdit={askToUnlock}
        gameFixedReason={
          followerCount
            ? "Plays follow this Plan, so its game stays the same"
            : undefined
        }
        /* Archive keeps the saved Plan, so unsaved changes come first. */
        canArchive={!isDirty}
        savedPlan={
          plan
            ? {
                id: plan.id,
                isArchived: false,
                linkedPlayCount: plan.linkedPlayCount,
                name: name.trim() || plan.name,
              }
            : null
        }
        onRename={() => setIsDetailsOpen(true)}
        isSaved={Boolean(plan)}
        isSaving={isSaving}
        embedded={Boolean(embedding)}
        isSwitching={isSwitching}
        name={name}
        onSave={save}
        onShare={() => setIsShareOpen(true)}
        onGameChange={changeGame}
        versionGame={versionGame}
        versionGroup={context.versionGroup}
        versionGroups={data.versionGroups}
      />

      {followerCount ? (
        <PlannerFollowersSection count={followerCount} locked={!isUnlocked} />
      ) : null}

      {offered ? (
        <PlannerDraftOfferSection
          draft={offered}
          onContinue={() => continueDraft(offered)}
          onStartFresh={() => {
            clearPlanDraft(data.trainerId);
            dismissOffer();
          }}
        />
      ) : null}

      <PlannerDockSection
        byId={byId}
        issues={issues}
        locked={!isUnlocked}
        onCancelReplace={cancelReplace}
        onClear={whenUnlocked(team.clearSlots)}
        onMove={whenUnlocked(team.moveSlot)}
        onOpenCheck={() => setIsCheckOpen(true)}
        onOpenSlot={setOpenSlot}
        onPlace={place}
        onRandom={(mode) => whenUnlocked(() => random(mode))()}
        onRemove={whenUnlocked(requestRemove)}
        replacing={replacing}
        slots={team.slots}
        tip={tip}
      />

      {swapIndex !== null ? (
        <p role="status" className="text-ink copy-body">
          Pick the Pokémon for slot {swapIndex + 1}.{" "}
          <TextLink onClick={() => setSwapIndex(null)}>Cancel</TextLink>
        </p>
      ) : null}
    </PageBand>
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/*
       * The team follows you down the list. A page that hosts the Planner
       * (the Codex) has its own top edge, so there the band stays put.
       */}
      {embedding ? (
        band
      ) : (
        <PlannerDockedBar
          byId={byId}
          canEdit={isUnlocked}
          canSave={members.length > 0 && isDirty}
          saveNeedsDownload={saveNeedsDownload}
          isSaving={isSaving}
          onOpenSlot={setOpenSlot}
          onSave={save}
          slots={team.slots}
          title={plan ? name.trim() || plan.name : "New Plan"}
          versionGame={versionGame}
        >
          {band}
        </PlannerDockedBar>
      )}

      {/* Picking waits on Unlock; a locked Plan's check opens in its sheet. */}
      {isUnlocked ? (
        <PlannerPoolSection
          byId={byId}
          filters={filters}
          isFull={isFull}
          onFiltersChange={setFilters}
          onPick={whenUnlocked(pick)}
          replacingId={replacingId}
          sections={context.sections}
          slotByFormId={slotByFormId}
          types={context.types}
          includedExpansionIds={expansions}
          versionGame={versionGame}
          versionGroup={context.versionGroup}
        />
      ) : null}

      <PlannerSlotSheet
        buildFields={context.buildFields}
        byId={byId}
        index={openSlot}
        abilityEffects={context.abilityEffects}
        natures={context.natures}
        onClose={() => setOpenSlot(null)}
        onMove={(from, to) => {
          team.moveSlot(from, to);
          setOpenSlot(to);
        }}
        onRemove={requestRemove}
        onSwap={(index) => {
          setOpenSlot(null);
          setSwapIndex(index);
          const pool = document.getElementById("planner-pool");

          if (pool) glideTo(pool);
        }}
        onUnlock={() => askToUnlock(() => {})}
        onUpdate={team.updateSlot}
        readOnly={!isUnlocked}
        slots={team.slots}
        versionGroup={context.versionGroup}
      />

      <PlannerRemoveDialog
        name={
          confirmRemoveIndex === null
            ? ""
            : (byId.get(team.slots[confirmRemoveIndex]?.formId ?? -1)?.name ??
              "this Pokémon")
        }
        open={confirmRemoveIndex !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmRemoveIndex(null);
        }}
        onConfirm={() => {
          if (confirmRemoveIndex !== null) {
            team.removeSlot(confirmRemoveIndex);
          }
        }}
      />

      <PlannerTeamCheckSheet
        battles={{
          expansionIds: expansions,
          gameId: versionGame.id,
          generationOrder: context.versionGroup.generationOrder,
          members,
          versionGroupId: context.versionGroup.id,
          versionGroupSlug: context.versionGroup.slug,
        }}
        coverage={coverage}
        issues={issues}
        matchups={matchups}
        onIncludeExpansion={whenUnlocked((versionGroupId: number) =>
          setExpansions((current) => [
            ...new Set([...current, versionGroupId]),
          ]),
        )}
        onOpenChange={setIsCheckOpen}
        open={isCheckOpen}
        planName={name.trim() || untitledPlanName}
        team={teamPokemon}
      />

      {isDetailsOpen ? (
        <NameDialog
          label="Plan name"
          placeholder="For example, Mono Water team"
          open
          onOpenChange={setIsDetailsOpen}
          initialName={plan ? name : ""}
          title={plan ? "Rename Plan" : "Save Plan"}
          description={
            plan ? undefined : `Name your ${context.versionGroup.name} Plan.`
          }
          submitLabel={plan ? "Rename" : "Save Plan"}
          onSubmit={async (planName) => {
            if (!plan) {
              setName(planName);

              return saveAs({ name: planName });
            }

            const result = await renamePlanAction(plan.id, planName);

            if (result.status === "error") return result.message;

            setName(result.name);
            toast.success(`Renamed to ${result.name}`);

            return null;
          }}
        />
      ) : null}

      <PlannerUnlockDialog
        followerCount={followerCount}
        open={pendingEdit !== null}
        onOpenChange={(open) => {
          if (!open) setPendingEdit(null);
        }}
        onConfirm={() => {
          setIsUnlocked(true);
          pendingEdit?.();
        }}
      />

      <PlannerSwitchDialog
        changed={pendingSwitch?.changed ?? []}
        removed={pendingSwitch?.removed ?? []}
        open={pendingSwitch !== null}
        onOpenChange={(open) => {
          if (!open) setPendingSwitch(null);
        }}
        onConfirm={() => {
          if (pendingSwitch) {
            switchVersionGroup(
              pendingSwitch.slug,
              pendingSwitch.kept,
              pendingSwitch.versionGameSlug,
            );
          }
        }}
        versionGroupName={pendingSwitch?.versionGroupName ?? ""}
      />

      <PlannerShareDialog
        link={shareLink}
        onImport={whenUnlocked(applyShare)}
        onImportTeam={whenUnlocked(applySharedPlan)}
        onOpenChange={setIsShareOpen}
        open={isShareOpen}
      />
    </div>
  );
};

"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamRosterData } from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useStoredChoice } from "@/shared/hooks/use-stored-choice";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { TeamView } from "@/modules/mainline/shared/components/team-view-switch";
import { ListWithPanel } from "@/shared/components/surfaces/list-with-panel";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";

import {
  AddPokemonSheet,
  type AddPokemonMode,
  type AddPokemonPreset,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-sheet";
import type { AddPokemonPlacement } from "@/modules/mainline/features/plays/shared/components/add-pokemon-details-step";
import type { ChangeReport } from "./data/team-member-quick-edit";
import { TeamMemberQuickSheet } from "./sections/quick-sheet/team-member-quick-sheet";
import { TeamPastMembers } from "./sections/roster/team-past-members";
import { canEditTeamMember } from "./sections/selected-pokemon/team-member-model";
import { TeamMemberEditorSheet } from "./sections/editor/team-member-editor-sheet";
import { TeamRosterHead } from "./sections/roster/team-roster-head";
import {
  formatTeamRosterSummary,
  getDefaultTeamMember,
  getTeamRosterSheetKeys,
  getMemberRuleWarnings,
  getTeamRosterSummary,
  teamRosterViews,
} from "./sections/roster/team-roster-model";
import {
  TeamRosterGroupHead,
  TeamRosterSection,
} from "./sections/roster/team-roster-section";
import { TeamRosterShare } from "./sections/roster/team-roster-share";
import {
  TeamMemberDetail,
  TeamRosterStart,
} from "./sections/selected-pokemon/team-member-detail";
import { TeamMemberDetailSheet } from "./sections/selected-pokemon/team-member-detail-sheet";
import { battleFormMechanics } from "@/modules/reference/features/pokemon/data/battle-mechanics";

import { moveMainlinePlayPokemonAction } from "./client/team-member-mutation-actions";
import {
  applyRosterMove,
  describeRosterMove,
  getRosterMove,
} from "@/modules/mainline/features/plays/shared/utils/roster-moves";

/* A change said in a toast, its Undo as the toast's action. */
const toastReport: ChangeReport = {
  failed: (message) => toast.error(message),
  saved: (message, undo) =>
    toast.success(
      message,
      undo ? { action: { label: "Undo", onClick: undo } } : undefined,
    ),
};

type MainlinePlayTeamRosterProps = {
  /*
   * The route's `?add=` (v3 "Add to a Play"): open Add Pokémon straight
   * away, on one species (and form) when the link names it.
   */
  addRequest?: { preset: AddPokemonPreset | null } | null;
  data: MainlinePlayTeamRosterData;
  /* The Pokémon a link asked to open on, such as an Overview card. */
  initialPokemonId?: string | null;
  playId: string;
};

/*
 * The Roster, as v3 draws it: the page head with Add Pokémon, the Active
 * team and the Reserve as cards, and the selected Pokémon's profile
 * beside them (a bottom sheet on phones and tablets). Edit opens the
 * editor; Add Pokémon and Replace share one species picker. A Pokémon moves
 * by dragging it onto another slot (at once) or from the editor's Slot (on
 * Save), and the roster redraws at once while the move saves. The compact
 * view writes every Pokémon out on its own wide card instead, with no panel.
 */
export const MainlinePlayTeamRoster = ({
  addRequest = null,
  data,
  initialPokemonId = null,
  playId,
}: MainlinePlayTeamRosterProps) => {
  const router = useRouter();
  const { mechanics } = data;
  const [roster, showMove] = useOptimistic(
    data.roster,
    (current, move: { playPokemonId: string; toSlot: number }) =>
      applyRosterMove(current, move.playPokemonId, move.toSlot),
  );
  const [isMoving, startMoving] = useTransition();
  const versionGroupSlug = data.play.version_group_slug;
  const defaultMember = getDefaultTeamMember(roster, initialPokemonId);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
    defaultMember?.play_pokemon_id ?? null,
  );
  /* A Pokémon named by the link opens straight away in the phone sheet. */
  const [mobileDetailOpen, setMobileDetailOpen] = useState(
    Boolean(
      initialPokemonId && defaultMember?.play_pokemon_id === initialPokemonId,
    ),
  );
  /*
   * On a phone a Pokémon of yours opens its sheet of quick edits; its
   * profile (`profile`) is for its battle forms, and for one that has left.
   */
  const [phoneSheet, setPhoneSheet] = useState<"edit" | "profile">("edit");
  const [pickerOpen, setPickerOpen] = useState(Boolean(addRequest));
  const [pickerPlacement, setPickerPlacement] =
    useState<AddPokemonPlacement | null>(null);
  const [pickerMode, setPickerMode] = useState<AddPokemonMode>({
    kind: "add",
  });
  const [editorOpen, setEditorOpen] = useState(false);
  const usesDetailSheet = useBottomSheetLayout();
  const isPhone = useIsMobile();
  const [storedView, storeView] = useStoredChoice(
    "voydex-team-roster-view",
    teamRosterViews,
  );
  const selectedMember =
    roster.find((member) => member.play_pokemon_id === selectedMemberId) ??
    defaultMember;
  const selectedBattle = selectedMember?.play_pokemon_id
    ? (data.battles[selectedMember.play_pokemon_id] ?? null)
    : null;
  const selectedEvents = selectedMember?.play_pokemon_id
    ? data.moments.byPokemonId[selectedMember.play_pokemon_id]
    : undefined;
  const selectedMoments = selectedEvents
    ? {
        context: toPlayMomentContext(data.moments.context),
        events: selectedEvents,
      }
    : null;
  const summary = getTeamRosterSummary(roster);
  const hasPokemon = summary.activeCount + summary.reserveCount > 0;
  /* A phone keeps its cards and their sheet: a wide card has no room there. */
  const isCompact = !isPhone && hasPokemon && storedView === "compact";
  /* No panel beside the roster, so a Pokémon opens in its sheet. */
  const opensInSheet = usesDetailSheet || isCompact;
  const selectedWarnings = selectedMember
    ? getMemberRuleWarnings(selectedMember, data.ruleChecks)
    : [];
  const brokenRulesById = Object.fromEntries(
    roster.map((member) => [
      member.play_pokemon_id ?? "",
      getMemberRuleWarnings(member, data.ruleChecks).map(
        (warning) => warning.ruleName,
      ),
    ]),
  );

  /* What the phone shows of the selected Pokémon. */
  const phoneView =
    selectedMember && canEditTeamMember(selectedMember)
      ? phoneSheet
      : "profile";

  const selectMember = (member: MainlinePlayTeamMember) => {
    setSelectedMemberId(member.play_pokemon_id);
    setPhoneSheet("edit");

    if (opensInSheet) {
      setMobileDetailOpen(true);
    }
  };

  /* A sheet left open behind the panel never pops up with the new view. */
  const changeView = (view: TeamView) => {
    setMobileDetailOpen(false);
    storeView(view);
  };

  /* Saves a move; the roster shows it at once and settles when it lands. */
  const saveMove = (
    playPokemonId: string,
    toSlot: number,
    onSaved: () => void,
    report: ChangeReport,
  ) => {
    startMoving(async () => {
      showMove({ playPokemonId, toSlot });
      const result = await moveMainlinePlayPokemonAction({
        playId,
        playPokemonId,
        toSlot,
      });

      if (result.status === "error") {
        report.failed(result.message);
        return;
      }

      onSaved();
    });
  };

  /*
   * A drop, the editor's Slot once saved, or the phone sheet's Move; its
   * Undo (in the toast, or the sheet's footer) moves it back.
   */
  const moveMember = (
    playPokemonId: string,
    toSlot: number,
    report: ChangeReport = toastReport,
  ) => {
    const member = roster.find(
      (candidate) => candidate.play_pokemon_id === playPokemonId,
    );
    const fromSlot = member?.slot;
    const move = getRosterMove(roster, playPokemonId, toSlot);

    if (!member || !fromSlot || move.kind === "stay") {
      return;
    }

    if (move.kind === "blocked") {
      report.failed(move.reason);
      return;
    }

    saveMove(
      playPokemonId,
      toSlot,
      () =>
        report.saved(describeRosterMove(member, move), () =>
          saveMove(
            playPokemonId,
            fromSlot,
            () => report.saved("Moved back"),
            report,
          ),
        ),
      report,
    );
  };

  const openAdd = (placement: AddPokemonPlacement | null = null) => {
    setPickerMode({ kind: "add" });
    setPickerPlacement(placement);
    setPickerOpen(true);
  };

  /* A phone edits in its own sheet; wider screens open the editor. */
  const openEditor = () => {
    if (isPhone) {
      setPhoneSheet("edit");
      return;
    }

    setMobileDetailOpen(false);
    setEditorOpen(true);
  };

  const openReplace = (member: MainlinePlayTeamMember) => {
    setEditorOpen(false);
    setMobileDetailOpen(false);
    setPickerMode({
      kind: "replace",
      name: getPlayTeamMemberName(member),
      playPokemonId: member.play_pokemon_id ?? "",
    });
    setPickerOpen(true);
  };

  const changePickerOpen = (open: boolean) => {
    setPickerOpen(open);

    /* The link's request is done once the sheet closes. */
    if (!open && addRequest) {
      router.replace(appRoutes.mainlinePlayTeam(playId), { scroll: false });
    }
  };
  const sheetKeys = getTeamRosterSheetKeys(
    selectedMember?.play_pokemon_id ?? "",
    pickerMode,
  );

  const canGigantamax =
    selectedBattle?.forms.some(
      (form) => form.mechanic === battleFormMechanics.dynamax,
    ) ?? false;
  const share = <TeamRosterShare gameId={data.play.game_id} roster={roster} />;

  return (
    <div className="grid min-w-0 gap-6 md:gap-8">
      {isPhone ? (
        /* The bar names the Play and the switch the view: this is for readers. */
        <h2 className="sr-only">Team</h2>
      ) : (
        <TeamRosterHead
          canAdd={summary.activeCount < 6 || summary.reserveCount < 6}
          onAdd={() => openAdd()}
          onViewChange={changeView}
          share={share}
          view={hasPokemon ? storedView : null}
          summary={formatTeamRosterSummary(summary)}
        />
      )}

      <ListWithPanel
        head={
          <TeamRosterGroupHead
            action={isPhone ? share : null}
            count={summary.activeCount}
            group="active"
          />
        }
        list={
          <>
            <TeamRosterSection
              brokenRulesById={brokenRulesById}
              canDrag={!isPhone}
              isMoving={isMoving}
              mechanics={mechanics}
              onAdd={() => openAdd()}
              onAddToReserve={() => openAdd("reserve")}
              onMove={moveMember}
              roster={roster}
              selectedMemberId={
                isPhone || (isCompact && !mobileDetailOpen && !editorOpen)
                  ? null
                  : (selectedMember?.play_pokemon_id ?? null)
              }
              onSelect={selectMember}
              view={isCompact ? "compact" : "comfortable"}
            />
            {isPhone ? (
              <TeamPastMembers onSelect={selectMember} roster={roster} />
            ) : null}
            {hasPokemon ? null : (
              <div className="lg:hidden">
                <TeamRosterStart onAdd={() => openAdd()} playId={playId} />
              </div>
            )}
          </>
        }
        listWidth={isCompact ? "full" : "half"}
        panel={
          isPhone || isCompact ? null : (
            <TeamMemberDetail
              battle={selectedBattle}
              mechanics={mechanics}
              member={selectedMember}
              onAdd={() => openAdd()}
              onEdit={openEditor}
              playId={playId}
              moments={selectedMoments}
              versionGroupSlug={versionGroupSlug}
              warnings={selectedWarnings}
            />
          )
        }
      />

      {/*
       * Only where no panel stands beside the roster (a narrow window, the
       * compact view): widen the window and the panel takes over.
       * A phone opens it for battle forms and for one that has left.
       */}
      <TeamMemberDetailSheet
        battle={selectedBattle}
        mechanics={mechanics}
        member={selectedMember}
        onEdit={openEditor}
        open={
          mobileDetailOpen && (isPhone ? phoneView === "profile" : opensInSheet)
        }
        moments={selectedMoments}
        onOpenChange={setMobileDetailOpen}
        versionGroupSlug={versionGroupSlug}
        warnings={selectedWarnings}
      />

      {isPhone &&
      selectedMember?.play_pokemon_id &&
      canEditTeamMember(selectedMember) ? (
        <TeamMemberQuickSheet
          key={`quick-${selectedMember.play_pokemon_id}`}
          battleForms={
            selectedBattle?.forms.length
              ? "Battle forms"
              : selectedBattle?.zCrystal
                ? "Z-Moves"
                : null
          }
          canGigantamax={canGigantamax}
          mechanics={mechanics}
          member={selectedMember}
          moments={selectedMoments}
          onMove={moveMember}
          onOpenChange={setMobileDetailOpen}
          onReplace={() => openReplace(selectedMember)}
          onShowBattleForms={() => setPhoneSheet("profile")}
          open={mobileDetailOpen && phoneView === "edit"}
          playId={playId}
          roster={roster}
          versionGroupSlug={versionGroupSlug}
          warnings={selectedWarnings}
        />
      ) : null}

      {!isPhone && selectedMember?.play_pokemon_id ? (
        <TeamMemberEditorSheet
          key={sheetKeys.editor}
          canGigantamax={canGigantamax}
          mechanics={mechanics}
          member={selectedMember}
          onMove={moveMember}
          open={editorOpen}
          onOpenChange={setEditorOpen}
          onReplace={() => openReplace(selectedMember)}
          playId={playId}
          roster={roster}
        />
      ) : null}

      <AddPokemonSheet
        key={sheetKeys.picker}
        mechanics={mechanics}
        mode={pickerMode}
        onAdded={setSelectedMemberId}
        onOpenChange={changePickerOpen}
        open={pickerOpen}
        placement={pickerPlacement}
        playId={playId}
        preset={pickerMode.kind === "add" ? (addRequest?.preset ?? null) : null}
        reserveCount={summary.reserveCount}
        ruleChecks={data.ruleChecks}
        teamCount={summary.activeCount}
      />
    </div>
  );
};

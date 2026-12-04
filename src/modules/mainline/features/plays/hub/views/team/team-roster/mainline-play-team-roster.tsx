"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamRosterData } from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { useStickyPanel } from "@/shared/hooks/use-sticky-panel";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";

import {
  AddPokemonSheet,
  type AddPokemonMode,
  type AddPokemonPreset,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-sheet";
import type { AddPokemonPlacement } from "@/modules/mainline/features/plays/shared/components/add-pokemon-details-step";
import type { ChangeReport } from "./data/team-member-quick-edit";
import { TeamMemberQuickSheet } from "./sections/quick-sheet/team-member-quick-sheet";
import { TeamRosterPhoneSection } from "./sections/roster/team-roster-phone-section";
import { canEditTeamMember } from "./sections/selected-pokemon/team-member-model";
import { TeamMemberEditorSheet } from "./sections/editor/team-member-editor-sheet";
import { TeamRosterHead } from "./sections/roster/team-roster-head";
import {
  formatTeamRosterSummary,
  getDefaultTeamMember,
  getTeamRosterSheetKeys,
  getMemberRuleWarnings,
  getTeamRosterSummary,
} from "./sections/roster/team-roster-model";
import { TeamRosterSection } from "./sections/roster/team-roster-section";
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
 * Save), and the roster redraws at once while the move saves.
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
  const [detailPanelStyle, bindDetailPanel] = useStickyPanel<HTMLDivElement>();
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

    if (usesDetailSheet) {
      setMobileDetailOpen(true);
    }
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

  if (isPhone) {
    return (
      <div className="grid min-w-0 gap-6">
        {/* The bar names the Play and the switch the view: this is for readers. */}
        <h2 className="sr-only">Team</h2>
        <TeamRosterPhoneSection
          brokenRulesById={brokenRulesById}
          onAdd={() => openAdd()}
          onAddToReserve={() => openAdd("reserve")}
          onSelect={selectMember}
          roster={roster}
        />
        {summary.activeCount || summary.reserveCount ? null : (
          <TeamRosterStart onAdd={() => openAdd()} playId={playId} />
        )}

        <TeamMemberDetailSheet
          battle={selectedBattle}
          mechanics={mechanics}
          member={selectedMember}
          onEdit={openEditor}
          open={mobileDetailOpen && phoneView === "profile"}
          moments={selectedMoments}
          onOpenChange={setMobileDetailOpen}
          versionGroupSlug={versionGroupSlug}
          warnings={selectedWarnings}
        />

        {selectedMember?.play_pokemon_id &&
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

        <AddPokemonSheet
          key={sheetKeys.picker}
          mechanics={mechanics}
          mode={pickerMode}
          onAdded={setSelectedMemberId}
          onOpenChange={changePickerOpen}
          open={pickerOpen}
          placement={pickerPlacement}
          playId={playId}
          preset={
            pickerMode.kind === "add" ? (addRequest?.preset ?? null) : null
          }
          reserveCount={summary.reserveCount}
          ruleChecks={data.ruleChecks}
          teamCount={summary.activeCount}
        />
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-8">
      <TeamRosterHead
        canAdd={summary.activeCount < 6 || summary.reserveCount < 6}
        onAdd={() => openAdd()}
        summary={formatTeamRosterSummary(summary)}
      />

      {/*
       * The team takes half the column less half the gap, so its three
       * cards across stand exactly as wide as Overview's six across (a gap
       * of 1rem): the team looks the same on both pages.
       */}
      <div className="grid items-start gap-6 lg:grid-cols-[calc(50%-0.5rem)_minmax(0,1fr)]">
        <TeamRosterSection
          brokenRulesById={brokenRulesById}
          isMoving={isMoving}
          onAdd={() => openAdd()}
          onAddToReserve={() => openAdd("reserve")}
          onMove={moveMember}
          roster={roster}
          selectedMemberId={selectedMember?.play_pokemon_id ?? null}
          onSelect={selectMember}
        />
        <div
          ref={bindDetailPanel}
          style={detailPanelStyle}
          className="sticky-panel hidden min-w-0 lg:block"
        >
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
        </div>
        {selectedMember ? null : (
          <div className="lg:hidden">
            <TeamRosterStart onAdd={() => openAdd()} playId={playId} />
          </div>
        )}
      </div>

      {/* Only in the sheet layout: widen the window and the panel takes over. */}
      <TeamMemberDetailSheet
        battle={selectedBattle}
        mechanics={mechanics}
        member={selectedMember}
        onEdit={openEditor}
        open={mobileDetailOpen && usesDetailSheet}
        moments={selectedMoments}
        onOpenChange={setMobileDetailOpen}
        versionGroupSlug={versionGroupSlug}
        warnings={selectedWarnings}
      />

      {selectedMember?.play_pokemon_id ? (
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamRosterData } from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useStoredChoice } from "@/shared/hooks/use-stored-choice";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { TeamView } from "@/modules/mainline/shared/components/team-view-switch";
import { ListWithPanel } from "@/shared/components/surfaces/list-with-panel";

import {
  AddPokemonSheet,
  type AddPokemonMode,
  type AddPokemonPreset,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-sheet";
import type { AddPokemonPlacement } from "@/modules/mainline/features/plays/shared/components/add-pokemon-details-step";
import { useRosterMoves } from "./client/use-roster-moves";
import { TeamMemberSheet } from "./sections/member-sheet/team-member-sheet";
import { TeamPastMembers } from "./sections/roster/team-past-members";
import {
  getTeamMemberProfileData,
  getTeamMemberSheetState,
  type TeamMemberSheetState,
} from "./sections/selected-pokemon/team-member-model";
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

type MainlinePlayTeamRosterProps = {
  /*
   * The route's `?add=` (v3 "Add to a Play"): open Add Pokémon straight
   * away, on one species (and form) when the link names it.
   */
  addRequest?: { preset: AddPokemonPreset | null } | null;
  data: MainlinePlayTeamRosterData;
  /* The Pokémon a link asked to open on, such as a row of the Collection. */
  initialPokemonId?: string | null;
  playId: string;
};

/*
 * The Roster, as v3 draws it: the page head with Add Pokémon, the Active
 * team and the Reserve as cards, and the selected Pokémon's profile
 * beside them. Its one sheet (`TeamMemberSheet`) edits it, and shows its
 * profile where there is no room beside the roster; Add Pokémon and Replace
 * share one species picker. A Pokémon moves by dragging it onto another
 * slot (at once) or from the sheet, and the roster redraws at once while
 * the move saves. The compact view writes every Pokémon out on its own wide
 * card instead, with no panel, so its sheet shows the profile there too.
 */
export const MainlinePlayTeamRoster = ({
  addRequest = null,
  data,
  initialPokemonId = null,
  playId,
}: MainlinePlayTeamRosterProps) => {
  const router = useRouter();
  const { mechanics } = data;
  const { isMoving, moveMember, roster } = useRosterMoves(playId, data.roster);
  const versionGroupSlug = data.play.version_group_slug;
  const defaultMember = getDefaultTeamMember(roster, initialPokemonId);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
    defaultMember?.play_pokemon_id ?? null,
  );
  /* A Pokémon named by the link opens its sheet straight away. */
  const [sheetOpen, setSheetOpen] = useState(
    Boolean(
      initialPokemonId && defaultMember?.play_pokemon_id === initialPokemonId,
    ),
  );
  /* What its sheet was asked to show; null for what the screen opens on. */
  const [askedState, setAskedState] = useState<TeamMemberSheetState | null>(
    null,
  );
  const [pickerOpen, setPickerOpen] = useState(Boolean(addRequest));
  const [pickerPlacement, setPickerPlacement] =
    useState<AddPokemonPlacement | null>(null);
  const [pickerMode, setPickerMode] = useState<AddPokemonMode>({
    kind: "add",
  });
  const usesDetailSheet = useBottomSheetLayout();
  const isPhone = useIsMobile();
  const [storedView, storeView] = useStoredChoice(
    "voydex-team-roster-view",
    teamRosterViews,
  );
  const selectedMember =
    roster.find((member) => member.play_pokemon_id === selectedMemberId) ??
    defaultMember;
  const selectedProfile = selectedMember
    ? getTeamMemberProfileData(data, selectedMember)
    : null;
  const summary = getTeamRosterSummary(roster);
  const hasPokemon = summary.activeCount + summary.reserveCount > 0;
  /* A phone keeps its cards and their sheet: a wide card has no room there. */
  const isCompact = !isPhone && hasPokemon && storedView === "compact";
  /* No panel beside the roster, so a Pokémon opens in its sheet. */
  const opensInSheet = usesDetailSheet || isCompact;
  const brokenRulesById = Object.fromEntries(
    roster.map((member) => [
      member.play_pokemon_id ?? "",
      getMemberRuleWarnings(member, data.ruleChecks).map(
        (warning) => warning.ruleName,
      ),
    ]),
  );

  const sheetState = getTeamMemberSheetState(selectedMember, {
    asked: askedState,
    isPhone,
  });

  const selectMember = (member: MainlinePlayTeamMember) => {
    setSelectedMemberId(member.play_pokemon_id);
    setAskedState(null);

    if (opensInSheet) {
      setSheetOpen(true);
    }
  };

  /* A sheet left open behind the panel never pops up with the new view. */
  const changeView = (view: TeamView) => {
    setSheetOpen(false);
    storeView(view);
  };

  const openAdd = (placement: AddPokemonPlacement | null = null) => {
    setPickerMode({ kind: "add" });
    setPickerPlacement(placement);
    setPickerOpen(true);
  };

  const openEditor = () => {
    setAskedState("edit");
    setSheetOpen(true);
  };

  const openReplace = (member: MainlinePlayTeamMember) => {
    setSheetOpen(false);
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
                isPhone || (isCompact && !sheetOpen)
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
              battle={selectedProfile?.battle ?? null}
              mechanics={mechanics}
              member={selectedMember}
              onAdd={() => openAdd()}
              onEdit={openEditor}
              playId={playId}
              moments={selectedProfile?.moments ?? null}
              versionGroupSlug={versionGroupSlug}
              warnings={selectedProfile?.warnings ?? []}
            />
          )
        }
      />

      {selectedMember?.play_pokemon_id && selectedProfile ? (
        <TeamMemberSheet
          key={sheetKeys.member}
          {...selectedProfile}
          mechanics={mechanics}
          member={selectedMember}
          onMove={moveMember}
          onOpenChange={setSheetOpen}
          onReplace={() => openReplace(selectedMember)}
          onStateChange={setAskedState}
          /* Widen the window and the panel takes its view over. */
          open={sheetOpen && (sheetState === "edit" || opensInSheet)}
          playId={playId}
          roster={roster}
          savesAtOnce={isPhone}
          state={sheetState}
          versionGroupSlug={versionGroupSlug}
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

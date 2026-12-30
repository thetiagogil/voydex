"use client";

import { Suspense, useState } from "react";

import {
  useSheetFocus,
  type FocusWhenGone,
} from "@/modules/mainline/features/plays/hub/client/use-sheet-focus";
import { playPageReads } from "@/modules/mainline/features/plays/hub/client/play-page-reads";
import { useRosterMoves } from "@/modules/mainline/features/plays/hub/views/team/team-roster/client/use-roster-moves";
import { TeamMemberSheet } from "@/modules/mainline/features/plays/hub/views/team/team-roster/sections/member-sheet/team-member-sheet";
import { getTeamRosterSummary } from "@/modules/mainline/features/plays/hub/views/team/team-roster/sections/roster/team-roster-model";
import {
  getTeamMemberProfileData,
  getTeamMemberSheetState,
  type TeamMemberSheetState,
} from "@/modules/mainline/features/plays/hub/views/team/team-roster/sections/selected-pokemon/team-member-model";
import { AddPokemonSheet } from "@/modules/mainline/features/plays/shared/components/add-pokemon-sheet";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";
import { useIsMobile } from "@/shared/hooks/use-mobile";

/*
 * The Roster's sheet for one Pokémon, reading the Play's team, which the
 * Play keeps ready. Replace closes it and opens the species picker, as on
 * the Roster.
 */
const OpenedTeamMemberSheet = ({
  finalFocus,
  onOpenChange,
  open,
  playId,
  playPokemonId,
}: {
  finalFocus: () => HTMLElement | true;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  playId: string;
  playPokemonId: string;
}) => {
  const { key, read } = playPageReads(playId).team(null);
  /* A sheet: it waits for its read (`showsLast`). */
  const data = useLocalPageData(key, read, undefined, { showsLast: false });
  const { moveMember, roster } = useRosterMoves(playId, data.roster);
  const [askedState, setAskedState] = useState<TeamMemberSheetState | null>(
    null,
  );
  const [isReplacing, setIsReplacing] = useState(false);
  const isPhone = useIsMobile();
  const member = roster.find(
    (candidate) => candidate.play_pokemon_id === playPokemonId,
  );

  if (!member) {
    return null;
  }

  const summary = getTeamRosterSummary(roster);

  return (
    <>
      <TeamMemberSheet
        {...getTeamMemberProfileData(data, member)}
        finalFocus={finalFocus}
        mechanics={data.mechanics}
        member={member}
        onMove={moveMember}
        onOpenChange={onOpenChange}
        onReplace={() => {
          onOpenChange(false);
          setIsReplacing(true);
        }}
        onStateChange={setAskedState}
        open={open}
        playId={playId}
        roster={roster}
        savesAtOnce={isPhone}
        state={getTeamMemberSheetState(member, { asked: askedState, isPhone })}
        versionGroupSlug={data.play.version_group_slug}
      />
      <AddPokemonSheet
        finalFocus={finalFocus}
        mechanics={data.mechanics}
        mode={{
          kind: "replace",
          name: getPlayTeamMemberName(member),
          playPokemonId,
        }}
        onOpenChange={setIsReplacing}
        open={isReplacing}
        playId={playId}
        reserveCount={summary.reserveCount}
        ruleChecks={data.ruleChecks}
        teamCount={summary.activeCount}
      />
    </>
  );
};

/*
 * One of the Play's Pokémon over the page you are on, away from its Roster
 * (Overview's team, a Plan's "Outside the Plan"): `open` opens its sheet,
 * `sheet` is the sheet to render. It is the Roster's own sheet and does all
 * it does there, and closing it leaves you where you were. Where that
 * Pokémon left the page meanwhile, `getFocusWhenGone` says where focus goes.
 */
export const useTeamMemberOpening = (
  playId: string,
  { getFocusWhenGone }: { getFocusWhenGone?: FocusWhenGone } = {},
) => {
  const { finalFocus, noteOpener } = useSheetFocus(getFocusWhenGone);
  /* One opening of the sheet, kept while it closes. */
  const [opening, setOpening] = useState<{
    id: number;
    isOpen: boolean;
    playPokemonId: string;
  } | null>(null);

  const open = (playPokemonId: string) => {
    noteOpener();
    setOpening((current) => ({
      id: (current?.id ?? 0) + 1,
      isOpen: true,
      playPokemonId,
    }));
  };

  /* The sheet joins the page only once a Pokémon asks for it. */
  const sheet = opening ? (
    <Suspense fallback={null}>
      <OpenedTeamMemberSheet
        key={opening.id}
        finalFocus={finalFocus}
        onOpenChange={(isOpen) =>
          setOpening((current) => current && { ...current, isOpen })
        }
        open={opening.isOpen}
        playId={playId}
        playPokemonId={opening.playPokemonId}
      />
    </Suspense>
  ) : null;

  return { open, sheet };
};

import { useId } from "react";

import { MoveRows } from "@/modules/mainline/features/plays/hub/components/move-rows";

import type { TeamMove } from "./team-member-model";
import { TeamMemberSectionLabel } from "./team-member-section-label";

/*
 * The recorded moves under their label, or what a battle mechanic turns them
 * into (Z-Moves, Max Moves), under its own title.
 */
export const TeamMemberMoves = ({
  empty,
  moves,
  title = "Moves",
}: {
  /* Said when no move qualifies, such as none matching a Z-Crystal. */
  empty?: string;
  moves: TeamMove[];
  title?: string;
}) => {
  const labelId = useId();

  return (
    <div className="mt-5">
      <TeamMemberSectionLabel id={labelId}>{title}</TeamMemberSectionLabel>
      {!moves.length && empty ? (
        <p className="text-ink-2 copy-note">{empty}</p>
      ) : null}
      <MoveRows labelledBy={labelId} moves={moves} />
    </div>
  );
};

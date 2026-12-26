import { useId, type ReactNode } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  BattleFormNote,
  BattleMovesSection,
} from "@/modules/mainline/shared/components/battle-form-note";
import { PokemonFactList } from "@/modules/mainline/shared/components/pokemon-fact-list";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import type {
  MemberBattle,
  MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { SheetSection } from "@/shared/components/overlays/sheet-section";

import { getTeamMemberFacts, getTeamMoves } from "./team-member-model";
import {
  TeamMemberMoments,
  type TeamMemberMomentsData,
} from "./team-member-moments";

/*
 * What a Pokémon of yours has recorded, to read: the same parts in the same
 * order as the fields that change them (`PokemonFields`), under the same
 * head. Beside the roster, and in its sheet's view.
 */
export const TeamMemberProfile = ({
  battle,
  battleForm,
  mechanics,
  member,
  moments,
  notice,
}: {
  /* Its battle forms and Z-Moves in this game; null when it has none. */
  battle: MemberBattle | null;
  /* The battle form it shows (`useBattleFormPick`); null for its own. */
  battleForm: MemberBattleForm | null;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  /* Its latest moments; null for a member the Roster read none for. */
  moments: TeamMemberMomentsData | null;
  /* A note over its details, such as the rules it breaks. */
  notice?: ReactNode;
}) => {
  const movesId = useId();
  const facts = getTeamMemberFacts(member, mechanics);
  const moves = getTeamMoves(member.moves, mechanics.context.versionGroupId);

  return (
    <div className="grid min-w-0 gap-6">
      {notice}
      {battleForm ? (
        <BattleFormNote
          battleForm={battleForm}
          showsAbility={supportsGameMechanic(
            mechanics,
            gameMechanics.abilities,
          )}
        />
      ) : null}
      {moves.length ? (
        <SheetSection title={<span id={movesId}>Moves</span>}>
          <MoveRows labelledBy={movesId} moves={moves} />
        </SheetSection>
      ) : null}
      <BattleMovesSection battle={battle} battleForm={battleForm} />
      <SheetSection title="Details">
        <PokemonFactList facts={facts} />
      </SheetSection>
      {member.personal_notes ? (
        <SheetSection title="Notes">
          <p className="tile text-ink-2 copy-body leading-relaxed">
            “{member.personal_notes}”
          </p>
        </SheetSection>
      ) : null}
      {moments ? <TeamMemberMoments {...moments} member={member} /> : null}
    </div>
  );
};

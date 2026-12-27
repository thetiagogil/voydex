import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { SlotPicker } from "@/shared/components/choices/slot-picker";

import { getRosterSlotGroups } from "@/modules/mainline/features/plays/shared/utils/roster-moves";

/*
 * Slot: where it sits, for a keyboard or a phone. In the form, picking a
 * square only marks it and previews the team after the move, or the swap
 * with whoever is there, which happens when you save. Under a phone's Move
 * (`title`) a square moves it at once.
 */
export const TeamMemberEditorWhereStep = ({
  member,
  onPick,
  roster,
  slot,
  title = "Slot",
}: {
  member: MainlinePlayTeamMember;
  onPick: (slot: number) => void;
  roster: readonly MainlinePlayTeamMember[];
  /* The slot picked so far, 1 to 12; the Pokémon's own until another is. */
  slot: number;
  title?: string;
}) => (
  <SheetSection title={title}>
    <SlotPicker
      ariaLabel={`Move ${getPlayTeamMemberName(member)} to`}
      groups={getRosterSlotGroups(roster, member.play_pokemon_id ?? "", slot)}
      selected={slot}
      onPick={onPick}
    />
  </SheetSection>
);

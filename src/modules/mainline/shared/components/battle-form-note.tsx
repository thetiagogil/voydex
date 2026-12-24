import { useId } from "react";

import {
  formatBattleStatChanges,
  getBattleMoves,
} from "@/modules/mainline/shared/utils/battle-form-display";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import type {
  MemberBattle,
  MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";

/*
 * What a battle form changes, over the fields of a sheet that shows one: its
 * own ability and its stats, in one quiet tile, and a warning when what the
 * Pokémon holds or knows can't reach it. The fields under it stay the
 * Pokémon's own.
 */
export const BattleFormNote = ({
  battleForm,
  showsAbility,
}: {
  battleForm: MemberBattleForm;
  /* The game has abilities. */
  showsAbility: boolean;
}) => {
  const ability = showsAbility ? battleForm.abilityName : null;
  const stats = formatBattleStatChanges(battleForm.statChanges);

  if (!ability && !stats && !battleForm.warning) {
    return null;
  }

  return (
    <div className="grid gap-3">
      {ability || stats ? (
        <div className="tile grid gap-1">
          <p className="copy-strong">In battle as {battleForm.name}</p>
          <FactRow
            as="p"
            className="text-ink-2 copy-note"
            facts={[ability ? `Ability ${ability}` : null, stats]}
          />
        </div>
      ) : null}
      {battleForm.warning ? (
        <Alert role="status" variant="warning">
          <AppIcon icon={appIcons.status.warning} />
          <AlertDescription className="text-pretty">
            {battleForm.warning}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
};

/*
 * Under a sheet's four moves: the Max Moves they become in the Gigantamax
 * form it shows, or the Z-Moves its Z-Crystal gives. Nothing otherwise.
 */
export const BattleMovesSection = ({
  battle,
  battleForm,
}: {
  battle: MemberBattle | null;
  battleForm: MemberBattleForm | null;
}) => {
  const id = useId();
  const zCrystal = battleForm ? null : (battle?.zCrystal ?? null);
  const moves = battleForm
    ? (battleForm.maxMoves ?? [])
    : zCrystal
      ? (battle?.zMoves ?? [])
      : [];

  if (!moves.length && !zCrystal) {
    return null;
  }

  return (
    <SheetSection
      title={
        <span id={id}>
          {zCrystal ? `Z-Moves with ${zCrystal.name}` : "Max Moves"}
        </span>
      }
    >
      {moves.length ? (
        <MoveRows labelledBy={id} moves={getBattleMoves(moves)} />
      ) : (
        <p className="text-ink-2 copy-note">
          None of its moves can use {zCrystal?.name}.
        </p>
      )}
    </SheetSection>
  );
};

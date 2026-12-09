"use client";

import { useState } from "react";

import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import { getTeamPlanVerdict } from "../../team-plan-display";
import {
  getPlayTeamMemberDetail,
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonSheetArt } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { StatusBadge } from "@/shared/components/status-badge";
import { cn } from "@/shared/utils/cn";

import { getTeamPlanPlannedImageUrl } from "../../components/team-plan-pokemon";
import { getTeamPlanTradeNote } from "../../team-plan-model";
import { getTeamPlanSteps } from "../../team-plan-steps";
import { TeamPlanStepsList } from "./team-plan-steps-list";

/*
 * One side of the head: a label, then the Pokémon's art and its name. Both
 * sides draw the art the same way, bare on the white head: nothing opens
 * here, so neither wears the edge of what you can open.
 */
const CompareSide = ({
  detail = null,
  imageUrl,
  label,
  name,
  missing = false,
}: {
  /* Under the name: your Pokémon's level, "Lv. 22". */
  detail?: string | null;
  imageUrl: string | null;
  label: string;
  /* Not caught yet: the planned art as a silhouette, and the words. */
  missing?: boolean;
  name: string;
}) => (
  <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
    <span className="copy-label text-ink-tint">{label}</span>
    <PokemonSheetArt
      imageUrl={imageUrl}
      look="bare"
      name={name}
      silhouette={missing}
    />
    <b
      className={cn(
        "font-display text-20 descender-room w-full truncate leading-tight font-semibold",
        missing && "text-ink-tint",
      )}
    >
      {missing ? "Not caught yet" : name}
    </b>
    {detail ? <span className="copy-meta text-ink-2">{detail}</span> : null}
  </div>
);

/*
 * The dialog's head: the planned target beside what this Play recorded for
 * it. It stays white: the two can be of different types, and one type's
 * tint would claim both.
 */
export const TeamPlanCompareHead = ({
  comparison,
  otherVersionName = null,
}: {
  comparison: MainlinePlayTeamPlanMemberComparison;
  /* The other game that has this target to itself, when it isn't caught. */
  otherVersionName?: string | null;
}) => {
  const member = comparison.playMember;

  return (
    <div
      /* The dialog is about these two: its head says all a tip would. */
      data-no-pokemon-tip="subject"
      /* On a phone the two sides span the dialog: they start under its close. */
      className="grid shrink-0 grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-start gap-3 pt-8 sm:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:pt-0"
    >
      {/* What you have, on its way to the Plan's: as the target's card reads. */}
      {member ? (
        <CompareSide
          detail={getPlayTeamMemberDetail(member)}
          label="In this Play"
          imageUrl={getPlayTeamMemberImageUrl(member)}
          name={getPlayTeamMemberName(member)}
        />
      ) : (
        <CompareSide
          label="In this Play"
          imageUrl={getTeamPlanPlannedImageUrl(comparison)}
          name={comparison.plannedName}
          missing
        />
      )}
      <AppIcon
        icon={appIcons.actions.continue}
        size="md"
        className="text-ink-tint mt-13 justify-self-center sm:mt-17"
      />
      <CompareSide
        label="Planned"
        imageUrl={getTeamPlanPlannedImageUrl(comparison)}
        name={comparison.plannedName}
      />
      {/*
       * How the target stands, in words, under the two of them. Not caught,
       * the first step says what to catch and where, so only a trade note
       * stays here.
       */}
      {member ? (
        <p className="copy-body text-ink-2 col-span-3 text-center">
          {getTeamPlanVerdict(comparison)}
        </p>
      ) : otherVersionName ? (
        <p className="col-span-3 flex justify-center">
          <StatusBadge size="sm" tone="warn">
            {getTeamPlanTradeNote(otherVersionName)}
          </StatusBadge>
        </p>
      ) : null}
    </div>
  );
};

type TeamPlanCompareDialogProps = {
  comparison: MainlinePlayTeamPlanMemberComparison | null;
  mechanics: GameMechanicsProfile;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  /*
   * The other game that has this target to itself ("Shield"), when this
   * Play's game can't catch it; null otherwise.
   */
  otherVersionName: string | null;
};

/*
 * The compare dialog: what this Play has beside the Plan's target, a
 * sentence on how it stands, then the road between them as steps (catch it,
 * evolve it, then what the Plan sets), each done or still to do. Both sides
 * line up at the top, each its art bare on the white head, then its name.
 */
export const TeamPlanCompareDialog = ({
  comparison,
  mechanics,
  onOpenChange,
  open,
  otherVersionName,
}: TeamPlanCompareDialogProps) => {
  /* The stage picked to catch, for the target it was picked on. */
  const [stage, setStage] = useState<{ id: number; slot: number } | null>(null);

  if (!comparison) return null;

  const stageId = stage?.slot === comparison.slot ? stage.id : null;
  const steps = getTeamPlanSteps(comparison, mechanics, stageId);

  return (
    <OverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={`Target ${comparison.slot}, ${comparison.plannedName}, compared with this Play`}
      titleHidden
      head={() => (
        <TeamPlanCompareHead
          comparison={comparison}
          otherVersionName={otherVersionName}
        />
      )}
    >
      {/* The road to the target: what is done and what is left. */}
      <TeamPlanStepsList
        onStageChange={(id) => setStage({ id, slot: comparison.slot })}
        stageId={stageId}
        steps={steps}
      />

      {comparison.memberNotes ? (
        <p
          className={cn(
            "tile text-ink-2 copy-body leading-relaxed",
            steps.length > 0 && "mt-6",
          )}
        >
          “{comparison.memberNotes}”
        </p>
      ) : null}
    </OverlayDialog>
  );
};

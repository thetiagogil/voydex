"use client";

import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import { getTeamPlanStatusDescription } from "../../team-plan-display";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonSheetArt } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Button } from "@/shared/components/ui/button";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { StatusBadge } from "@/shared/components/status-badge";
import { DialogClose } from "@/shared/components/ui/dialog";
import { cn } from "@/shared/utils/cn";

import { TeamPlanStatusPill } from "../../components/team-plan-pill";
import {
  getTeamPlanPlannedImageUrl,
  getTeamPlanTypeStyle,
} from "../../components/team-plan-pokemon";
import {
  getTeamPlanCompareRows,
  getTeamPlanTradeNote,
  type TeamPlanCompareState,
} from "../../team-plan-model";

/* An uncaught target's cells already say "Not caught yet", so no mark text. */
const markLabels: Record<TeamPlanCompareState, string | null> = {
  differs: "Differs from the Plan",
  empty: null,
  free: "Not set by the Plan",
  none: "Not recorded",
  ok: "Matches the Plan",
};

/* v3 marks: a check when it matches, "≠" when it differs, nothing otherwise. */
const CompareMark = ({ state }: { state: TeamPlanCompareState }) => (
  <>
    {state === "ok" ? (
      <AppIcon icon={appIcons.status.active} size="md" className="text-ok" />
    ) : null}
    {state === "differs" ? (
      <span aria-hidden className="text-warn-ink copy-strong">
        ≠
      </span>
    ) : null}
    {markLabels[state] ? (
      <span className="sr-only">{markLabels[state]}</span>
    ) : null}
  </>
);

/*
 * What this Play recorded for a field. A caught match that lacks the field
 * says "Not recorded"; an uncaught target leaves the cell empty, as v3 does.
 */
const RecordedValue = ({
  caught,
  recorded,
}: {
  caught: boolean;
  recorded: string | null;
}) => {
  if (recorded) return recorded;
  if (caught) return "Not recorded";

  return <span className="sr-only">Not caught yet</span>;
};

/*
 * One side of the head: a label, then the Pokémon's art and its name. Both
 * sides draw the art the same plain way: nothing opens here, so neither
 * wears the edge of what you can open.
 */
const CompareSide = ({
  imageUrl,
  label,
  name,
  missing = false,
}: {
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
      name={name}
      plain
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
  </div>
);

/*
 * The dialog's head: the planned target beside what this Play recorded for
 * it, on the target's type tint.
 */
export const TeamPlanCompareHead = ({
  comparison,
}: {
  comparison: MainlinePlayTeamPlanMemberComparison;
}) => {
  const member = comparison.playMember;

  return (
    <div
      /* The dialog is about these two: its head says all a tip would. */
      data-no-pokemon-tip="subject"
      style={getTeamPlanTypeStyle(comparison.plannedPrimaryType)}
      className="type-tint grid shrink-0 grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-start gap-3 p-4.5 sm:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:px-7 sm:py-6"
    >
      <CompareSide
        label="Planned"
        imageUrl={getTeamPlanPlannedImageUrl(comparison)}
        name={comparison.plannedName}
      />
      <AppIcon
        icon={appIcons.actions.continue}
        size="md"
        className="text-ink-tint mt-13 justify-self-center sm:mt-17"
      />
      {member ? (
        <CompareSide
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
 * v3 compare dialog: the planned target beside what this Play recorded, then
 * what the Plan asks for against what was recorded, row by row. Both sides
 * line up at the top, each its art in the same plain square, then its name.
 */
export const TeamPlanCompareDialog = ({
  comparison,
  mechanics,
  onOpenChange,
  open,
  otherVersionName,
}: TeamPlanCompareDialogProps) => {
  if (!comparison) return null;

  return (
    <OverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      fullScreenOnPhone
      size="xl"
      title={`Target ${comparison.slot}, ${comparison.plannedName}, compared with this Play`}
      titleHidden
      description={getTeamPlanStatusDescription(comparison.status)}
      headBleed
      head={() => <TeamPlanCompareHead comparison={comparison} />}
      footer={
        <>
          <span className="copy-meta text-ink-2 mr-auto">
            Plans are read only inside a Play
          </span>
          <DialogClose render={<Button variant="secondary" />}>
            Close
          </DialogClose>
        </>
      }
    >
      {/*
       * How the target stands, in the words its card has under it on a
       * computer: on a phone the card stands alone, so they are said here.
       */}
      <p className="mb-3 flex flex-wrap items-center gap-2">
        <TeamPlanStatusPill status={comparison.status} />
        {otherVersionName && !comparison.playMember ? (
          <StatusBadge size="sm" tone="warn">
            {getTeamPlanTradeNote(otherVersionName)}
          </StatusBadge>
        ) : null}
      </p>
      <table className="text-13 sm:text-15 w-full border-collapse">
        <caption className="sr-only">
          What the Plan asks for and what this Play recorded
        </caption>
        <thead>
          <tr className="border-line copy-label text-ink-3 border-b text-left">
            <th scope="col" className="w-22 px-2 py-2.5 sm:w-27.5">
              <span className="sr-only">Field</span>
            </th>
            <th scope="col" className="px-2 py-2.5">
              Plan asks for
            </th>
            <th scope="col" className="px-2 py-2.5">
              Recorded
            </th>
            <th scope="col" className="w-7.5 py-2.5">
              <span className="sr-only">Result</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {getTeamPlanCompareRows(comparison, mechanics).map((row, index) => (
            <tr
              /* "Extra move" can repeat, so rows key by position. */
              key={index}
              className={cn(
                "border-line border-b",
                /* Quieter than the warn pill: the "≠" carries the meaning. */
                row.state === "differs" &&
                  "bg-[color-mix(in_oklab,var(--warn-soft)_55%,var(--surface))]",
              )}
            >
              <th
                scope="row"
                className="copy-label text-ink-2 px-2 py-2.5 text-left"
              >
                {row.label}
              </th>
              <td
                className={cn(
                  "px-2 py-2.5 font-bold",
                  row.state === "free" && "text-ink-3 font-semibold",
                )}
              >
                {row.planned}
              </td>
              <td
                className={cn(
                  "px-2 py-2.5 font-bold",
                  row.state === "differs" && "text-warn-ink",
                  (row.state === "empty" || !row.recorded) &&
                    "text-ink-3 font-semibold",
                )}
              >
                <RecordedValue
                  caught={comparison.playMember !== null}
                  recorded={row.recorded}
                />
              </td>
              <td className="py-2.5 text-center">
                <CompareMark state={row.state} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {comparison.memberNotes ? (
        <p className="tile text-ink-2 copy-body mt-4.5 leading-relaxed">
          “{comparison.memberNotes}”
        </p>
      ) : null}
    </OverlayDialog>
  );
};

"use client";

import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import { getTeamPlanVerdict } from "../../team-plan-display";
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

import { getTeamPlanPlannedImageUrl } from "../../components/team-plan-pokemon";
import {
  getTeamPlanDetailRows,
  getTeamPlanTradeNote,
  type TeamPlanCompareState,
} from "../../team-plan-model";

/* An uncaught target has no result column, so "empty" needs no words. */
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
 * One side of the head: a label, then the Pokémon's art and its name. Both
 * sides draw the art the same way, bare on the white head: nothing opens
 * here, so neither wears the edge of what you can open.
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
      className="grid shrink-0 grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)]"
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
      {/* How the target stands, in words, under the two of them. */}
      <p className="copy-body text-ink-2 col-span-3 flex flex-col items-center gap-2 text-center">
        {getTeamPlanVerdict(comparison)}
        {otherVersionName && !member ? (
          <StatusBadge size="sm" tone="warn">
            {getTeamPlanTradeNote(otherVersionName)}
          </StatusBadge>
        ) : null}
      </p>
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
 * v3 compare dialog: the planned target beside what this Play recorded, a
 * sentence on how it stands, then what the Plan asks for against what was
 * recorded, row by row. Both sides line up at the top, each its art bare on
 * the white head, then its name.
 */
export const TeamPlanCompareDialog = ({
  comparison,
  mechanics,
  onOpenChange,
  open,
  otherVersionName,
}: TeamPlanCompareDialogProps) => {
  if (!comparison) return null;

  const caught = comparison.playMember !== null;
  const rows = getTeamPlanDetailRows(comparison, mechanics);

  return (
    <OverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      fullScreenOnPhone
      size="xl"
      title={`Target ${comparison.slot}, ${comparison.plannedName}, compared with this Play`}
      titleHidden
      head={() => (
        <TeamPlanCompareHead
          comparison={comparison}
          otherVersionName={otherVersionName}
        />
      )}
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
       * Only what the Plan sets: none of it means no table. Not caught yet,
       * nothing is recorded, so it says only what the Plan asks for.
       */}
      {rows.length > 0 ? (
        <table className="text-13 sm:text-15 w-full border-collapse">
          <caption className="sr-only">
            {caught
              ? "What the Plan asks for and what this Play recorded"
              : "What the Plan asks for"}
          </caption>
          <thead>
            <tr className="border-line copy-label text-ink-3 border-b text-left">
              <th scope="col" className="w-22 px-2 py-2.5 sm:w-27.5">
                <span className="sr-only">Field</span>
              </th>
              <th scope="col" className="px-2 py-2.5">
                Plan asks for
              </th>
              {caught ? (
                <>
                  <th scope="col" className="px-2 py-2.5">
                    Recorded
                  </th>
                  <th scope="col" className="w-7.5 py-2.5">
                    <span className="sr-only">Result</span>
                  </th>
                </>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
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
                <td className={cn("px-2 py-2.5 font-bold")}>{row.planned}</td>
                {caught ? (
                  <>
                    <td
                      className={cn(
                        "px-2 py-2.5 font-bold",
                        row.state === "differs" && "text-warn-ink",
                        (row.state === "empty" || !row.recorded) &&
                          "text-ink-3 font-semibold",
                      )}
                    >
                      {/* A field the Play left blank. */}
                      {row.recorded ?? "Not recorded"}
                    </td>
                    <td className="py-2.5 text-center">
                      <CompareMark state={row.state} />
                    </td>
                  </>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      {comparison.memberNotes ? (
        <p
          className={cn(
            "tile text-ink-2 copy-body leading-relaxed",
            rows.length > 0 && "mt-4.5",
          )}
        >
          “{comparison.memberNotes}”
        </p>
      ) : null}
    </OverlayDialog>
  );
};

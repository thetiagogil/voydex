import type { ReactNode } from "react";

import type { TeamMemberEditorStepProps } from "@/modules/mainline/features/plays/shared/components/team-member-editor-fields";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { TeamMemberEditorSupport } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import type { TeamMemberEditorOptionsState } from "../../client/use-team-member-editor-options";
import { TeamMemberEditorDetailsStep } from "../editor/team-member-editor-details-step";
import { TeamMemberEditorMovesStep } from "../editor/team-member-editor-moves-step";
import { TeamMemberEditorNotesStep } from "../editor/team-member-editor-notes-step";
import { TeamMemberEditorWhereStep } from "../editor/team-member-editor-where-step";
import { TeamMemberEditorWhoStep } from "../editor/team-member-editor-who-step";

/*
 * Every fact of a Pokémon you can change, in one form. Where each change
 * saves at once (a phone) its moves come first, as they change most while
 * you play, and its species, level and slot are in the sheet's head and its
 * actions. Where changes wait for Save it reads from who it is down, with
 * its slot.
 */
export const TeamMemberEditForm = ({
  children,
  formId,
  member,
  onCommit,
  onSubmit,
  optionsState,
  roster,
  savesAtOnce,
  supports,
  ...step
}: TeamMemberEditorStepProps & {
  /* Over the fields, such as the phone's row of actions. */
  children?: ReactNode;
  formId: string;
  member: MainlinePlayTeamMember;
  /* A typed field is left, or Enter pressed in it, where that saves it. */
  onCommit: () => void;
  onSubmit: () => void;
  optionsState: TeamMemberEditorOptionsState;
  roster: readonly MainlinePlayTeamMember[];
  savesAtOnce: boolean;
  supports: TeamMemberEditorSupport;
}) => {
  const who = (
    <TeamMemberEditorWhoStep
      {...step}
      member={member}
      supportsGender={supports.gender}
      supportsGigantamax={supports.gigantamax}
      withSpeciesAndLevel={!savesAtOnce}
    />
  );
  const moves =
    optionsState.status === "ready" ? (
      <TeamMemberEditorMovesStep
        change={step.change}
        edited={step.edited}
        member={member}
        options={optionsState.options}
        values={step.values}
      />
    ) : null;

  return (
    <form
      id={formId}
      className="grid gap-6"
      onBlur={savesAtOnce ? onCommit : undefined}
      onKeyDown={
        savesAtOnce
          ? (event) => {
              /* Enter in a one-line field saves it; a note keeps its new line. */
              if (
                event.key === "Enter" &&
                event.target instanceof HTMLInputElement
              ) {
                event.preventDefault();
                onCommit();
              }
            }
          : undefined
      }
      onSubmit={(event) => {
        event.preventDefault();

        if (!savesAtOnce) {
          onSubmit();
        }
      }}
    >
      {children}
      {savesAtOnce ? (
        moves
      ) : (
        <>
          {who}
          <TeamMemberEditorWhereStep
            member={member}
            onPick={(slot) => step.change("slot", String(slot))}
            roster={roster}
            slot={Number(step.values.slot)}
          />
        </>
      )}
      <TeamMemberEditorDetailsStep
        {...step}
        member={member}
        optionsState={optionsState}
        supports={supports}
      />
      {savesAtOnce ? who : moves}
      <TeamMemberEditorNotesStep {...step} />
    </form>
  );
};

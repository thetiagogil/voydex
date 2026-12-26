import type { ComponentProps, ReactNode } from "react";

import { toPokemonFieldChoices } from "@/modules/mainline/features/plays/shared/components/pokemon-field-choices";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  toPokemonFieldOffers,
  type TeamMemberEditorField,
  type TeamMemberEditorSupport,
  type TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { PokemonFields } from "@/modules/mainline/shared/components/pokemon-fields";

import type { TeamMemberEditorOptionsState } from "../../client/use-team-member-editor-options";
import { TeamMemberEditorWhereStep } from "../editor/team-member-editor-where-step";

/*
 * Every fact of a Pokémon you can change, in the fields every Pokémon sheet
 * shares. Where each change saves at once (a phone) its moves come first, as
 * they change most while you play, and its level and slot are in the sheet's
 * head and its actions. Where changes wait for Save it reads from who it is
 * down, with its slot.
 */
export const TeamMemberEditForm = ({
  afterMoves,
  change,
  children,
  edited,
  formId,
  id,
  member,
  onCommit,
  onSubmit,
  optionsState,
  roster,
  savesAtOnce,
  supports,
  values,
  versionGroupId,
}: Pick<ComponentProps<typeof PokemonFields>, "afterMoves"> & {
  change: <TField extends TeamMemberEditorField>(
    field: TField,
    value: TeamMemberEditorValues[TField],
  ) => void;
  /* Over the fields, such as the phone's row of actions. */
  children?: ReactNode;
  edited: (field: TeamMemberEditorField) => boolean;
  formId: string;
  id: string;
  member: MainlinePlayTeamMember;
  /* A typed field is left, or Enter pressed in it, where that saves it. */
  onCommit: () => void;
  onSubmit: () => void;
  optionsState: TeamMemberEditorOptionsState;
  roster: readonly MainlinePlayTeamMember[];
  savesAtOnce: boolean;
  supports: TeamMemberEditorSupport;
  values: TeamMemberEditorValues;
  /* The Play's game, whose figures its moves show. */
  versionGroupId: number | null;
}) => (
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
    <PokemonFields
      afterMoves={afterMoves}
      change={(field, value) =>
        change(field, value as TeamMemberEditorValues[typeof field])
      }
      edited={edited}
      id={id}
      nicknamePlaceholder={member.species_name ?? undefined}
      offers={{ ...toPokemonFieldOffers(supports), level: !savesAtOnce }}
      place={
        savesAtOnce ? null : (
          <TeamMemberEditorWhereStep
            member={member}
            onPick={(slot) => change("slot", String(slot))}
            roster={roster}
            slot={Number(values.slot)}
          />
        )
      }
      state={
        optionsState.status === "ready"
          ? {
              choices: toPokemonFieldChoices(optionsState.options, {
                member,
                versionGroupId,
              }),
              status: "ready",
            }
          : { ...optionsState, choices: {} }
      }
      teraTypeLocked={member.fixed_tera_type_id !== null}
      values={values}
    />
  </form>
);

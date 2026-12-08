"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { toPokemonFormOption } from "@/modules/reference/features/pokemon/components/pokemon-form-menu";
import { SelectControl } from "@/shared/components/select-control";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";

import type {
  EditorFormOption,
  TeamMemberEditorOptions,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import {
  changeMainlinePlayPokemonFormAction,
  evolveMainlinePlayPokemonAction,
  retireMainlinePlayPokemonAction,
} from "../../client/team-member-mutation-actions";
import { removeMainlinePlayPokemonAction } from "@/modules/mainline/features/plays/shared/client/team-member-remove-actions";
import { IconTip } from "@/shared/components/icon-tip";

import type { ChangeReport } from "../../data/team-member-quick-edit";

type Confirm = "delete" | "retire" | null;

/*
 * Evolve… and Change form: a head action that opens the list of forms, each
 * with its art, name and types; one a held item selects shows why it can't
 * be picked. Picking one acts straight away.
 */
const FormActionSelect = ({
  disabled,
  icon,
  label,
  onPick,
  targets,
}: {
  disabled: boolean;
  icon: React.ReactNode;
  label: string;
  onPick: (target: EditorFormOption) => void;
  targets: EditorFormOption[];
}) => (
  <SelectControl
    ariaLabel={label}
    className={buttonVariants({ variant: "secondary" })}
    disabled={disabled}
    onValueChange={(value) => {
      const target = targets.find((item) => String(item.formId) === value);

      if (target) {
        onPick(target);
      }
    }}
    options={targets.map((target) =>
      toPokemonFormOption({
        description: target.heldItemNote ?? undefined,
        disabled: target.heldItemNote !== null,
        imageUrl: target.imageUrl,
        label: target.name,
        name: target.name,
        typeSlugs: target.types.map((type) => type.slug),
        types: target.types,
        value: String(target.formId),
      }),
    )}
    placeholder={label}
    searchable={false}
    size="sm"
    triggerContent={
      <>
        {icon}
        {label}
      </>
    }
    value=""
    variant="ghost"
  />
);

/*
 * Evolve: one button for the one Pokémon it becomes, Evolve… with the list
 * where it can become several, switched off where it evolves no further.
 */
export const EvolveAction = ({
  disabled,
  evolutions,
  onEvolve,
}: {
  disabled: boolean;
  evolutions: EditorFormOption[];
  onEvolve: (target: EditorFormOption) => void;
}) =>
  evolutions.length > 1 ? (
    <FormActionSelect
      disabled={disabled}
      icon={<AppIcon icon={appIcons.product.evolved} inline="start" />}
      label="Evolve…"
      onPick={onEvolve}
      targets={evolutions}
    />
  ) : (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled || evolutions.length === 0}
      onClick={() => evolutions[0] && onEvolve(evolutions[0])}
    >
      <AppIcon icon={appIcons.product.evolved} inline="start" />
      {evolutions[0] ? `Evolve into ${evolutions[0].name}` : "Evolve"}
    </Button>
  );

/* Change form, where it has forms to take: the list, acting at once. */
export const ChangeFormAction = ({
  disabled,
  forms,
  onChange,
}: {
  disabled: boolean;
  forms: EditorFormOption[];
  onChange: (target: EditorFormOption) => void;
}) =>
  forms.length ? (
    <FormActionSelect
      disabled={disabled}
      icon={<AppIcon icon={appIcons.product.formChanged} inline="start" />}
      label="Change form"
      onPick={onChange}
      targets={forms}
    />
  ) : null;

/*
 * What happened, for the sheet that holds the actions: `changed` (it
 * evolved or changed form, and is still here) or `left` (retired, or its
 * record deleted).
 */
export type TeamMemberActionOutcome = "changed" | "left";

/*
 * The actions that act on a Pokémon at once, each recorded in History:
 * Evolve, Change form and Retire, and Delete record for mistakes. Retire
 * and Delete ask first, in `dialog`, which the caller places. What happened
 * is said in a toast, or through `report` where a sheet that stays open
 * says it (the toast would sit under it).
 */
export const useTeamMemberActions = ({
  member,
  onDone,
  playId,
  report,
}: {
  member: MainlinePlayTeamMember;
  onDone: (outcome: TeamMemberActionOutcome) => void;
  playId: string;
  report?: ChangeReport;
}) => {
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [isPending, startTransition] = useTransition();
  const name = getPlayTeamMemberName(member);
  const playPokemonId = member.play_pokemon_id ?? "";

  const run = (
    action: () => Promise<{ message: string; status: "error" | "success" }>,
    successMessage: string,
    outcome: TeamMemberActionOutcome,
  ) => {
    startTransition(async () => {
      const result = await action();

      if (result.status === "error") {
        if (report) {
          report.failed(result.message);
        } else {
          toast.error(result.message);
        }
        return;
      }

      setConfirm(null);
      onDone(outcome);

      if (report && outcome === "changed") {
        report.saved(successMessage);
      } else {
        toast.success(successMessage);
      }
    });
  };

  const evolve = (target: EditorFormOption) =>
    run(
      () =>
        evolveMainlinePlayPokemonAction({
          playId,
          playPokemonId,
          toFormId: target.formId,
          toSpeciesId: target.speciesId,
        }),
      `${name} evolved into ${target.name}`,
      "changed",
    );

  const changeForm = (target: EditorFormOption) =>
    run(
      () =>
        changeMainlinePlayPokemonFormAction({
          playId,
          playPokemonId,
          toFormId: target.formId,
        }),
      `${name} is now ${target.name}`,
      "changed",
    );

  const dialog = (
    <AlertDialog
      open={confirm !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) {
          setConfirm(null);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {confirm === "delete" ? `Delete ${name}?` : `Retire ${name}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {confirm === "delete"
              ? "For mistakes: it goes from this Play, with the moment it was added. To record that it left the team, retire it instead."
              : "It leaves the team and the reserve. History keeps it, and the moment it retired."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Keep it</AlertDialogCancel>
          <Button
            type="button"
            variant={confirm === "delete" ? "destructive" : "default"}
            disabled={isPending}
            aria-busy={isPending}
            onClick={() =>
              confirm === "delete"
                ? run(
                    () =>
                      removeMainlinePlayPokemonAction({
                        playId,
                        playPokemonId,
                        // A mistaken record takes its own "added" moment
                        // with it; its other moments stay in History.
                        undoAdd: true,
                      }),
                    `${name} deleted`,
                    "left",
                  )
                : run(
                    () =>
                      retireMainlinePlayPokemonAction({
                        playId,
                        playPokemonId,
                      }),
                    `${name} retired`,
                    "left",
                  )
            }
          >
            {isPending ? <Spinner data-icon="inline-start" /> : null}
            {confirm === "delete" ? "Delete record" : `Retire ${name}`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return {
    askDelete: () => setConfirm("delete"),
    askRetire: () => setConfirm("retire"),
    changeForm,
    dialog,
    evolve,
    isPending,
  };
};

/*
 * The editor's head actions (v3 `.sh-acts`, on the tinted head): Evolve,
 * Change form, Replace and Retire act straight away, each recorded in
 * History; options the game doesn't offer are left out. The bin at the end
 * deletes the record, for mistakes, and asks first.
 */
export const TeamMemberEditorActions = ({
  member,
  onDone,
  onReplace,
  options,
  playId,
}: {
  member: MainlinePlayTeamMember;
  onDone: () => void;
  onReplace: () => void;
  /* Null while the editor's options load. */
  options: TeamMemberEditorOptions | null;
  playId: string;
}) => {
  const actions = useTeamMemberActions({ member, onDone, playId });
  const species = member.species_name ?? "It";
  const evolutions = options?.evolutions ?? [];

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <EvolveAction
          disabled={actions.isPending}
          evolutions={evolutions}
          onEvolve={actions.evolve}
        />
        <ChangeFormAction
          disabled={actions.isPending}
          forms={options?.forms ?? []}
          onChange={actions.changeForm}
        />
        <Button
          type="button"
          variant="secondary"
          disabled={actions.isPending}
          onClick={onReplace}
        >
          <AppIcon icon={appIcons.product.replaced} inline="start" />
          Replace
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={actions.isPending}
          onClick={actions.askRetire}
        >
          <AppIcon icon={appIcons.product.retired} inline="start" />
          Retire
        </Button>
        <IconTip
          label="Delete record"
          trigger={
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="ml-auto"
              aria-label="Delete record"
              disabled={actions.isPending}
              onClick={actions.askDelete}
            >
              <AppIcon icon={appIcons.actions.delete} />
            </Button>
          }
        />
      </div>
      {options && !evolutions.length ? (
        <EvolvesNoFurther species={species} />
      ) : null}
      {actions.dialog}
    </div>
  );
};

/* Under Evolve, once the choices are in and it has nowhere to go. */
export const EvolvesNoFurther = ({ species }: { species: string }) => (
  <p className="text-ink-2 copy-meta">
    {`${species} doesn't evolve further in this game.`}
  </p>
);

"use client";

import { useId } from "react";

import { appRoutes } from "@/config/routes";
import { RuleWarningsNote } from "@/modules/mainline/features/plays/shared/components/rule-warnings-note";
import type { RuleWarning } from "@/modules/mainline/features/plays/shared/data/rule-checks";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getTeamMemberEditorSupport } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import {
  battleFormMechanics,
  type MemberBattle,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { NumberStepper } from "@/shared/components/fields/number-stepper";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Badge } from "@/shared/components/ui/badge";
import { FieldError } from "@/shared/components/ui/field";

import { useSheetChangeReport } from "../../client/use-sheet-change-report";
import { useTeamMemberDraftEdit } from "../../client/use-team-member-draft-edit";
import { useTeamMemberEditorOptions } from "../../client/use-team-member-editor-options";
import { useTeamMemberQuickEdit } from "../../client/use-team-member-quick-edit";
import type { ChangeReport } from "../../data/team-member-quick-edit";
import {
  getTeamMemberIdentity,
  getTeamMemberPlaceLabel,
} from "../../utils/team-member-display";
import {
  TeamMemberEditorActions,
  useTeamMemberActions,
} from "../editor/team-member-editor-actions";
import { TeamMemberEditorReview } from "../editor/team-member-editor-review";
import { TeamMemberActions } from "../selected-pokemon/team-member-actions";
import {
  canEditTeamMember,
  getShownTeamMember,
  getTeamMemberGender,
  getTeamMemberMeta,
  getTeamMemberPosition,
} from "../selected-pokemon/team-member-model";
import {
  TeamMemberMoments,
  type TeamMemberMomentsData,
} from "../selected-pokemon/team-member-moments";
import { TeamMemberRecord } from "../selected-pokemon/team-member-record";
import { useBattleFormPick } from "../selected-pokemon/use-battle-form-pick";
import { DraftFooter, LastChangeFooter } from "./team-member-edit-footer";
import { TeamMemberEditForm } from "./team-member-edit-form";
import { TeamMemberQuickActions } from "./team-member-quick-actions";

/* Reading what it has recorded, or changing it. */
export type TeamMemberSheetState = "edit" | "view";

/*
 * A Pokémon of yours, in one sheet with two states under one head. `view`
 * reads what it has recorded, its battle forms and its latest moments; one
 * that has left the team has only this. `edit` changes it: on a phone
 * (`savesAtOnce`) every fact saves the moment it changes, and the footer
 * says the last change with Undo; elsewhere it is a form whose changes can
 * be reviewed and wait for Save. The state swaps in place.
 */
export const TeamMemberSheet = ({
  battle,
  mechanics,
  member,
  moments,
  onMove,
  onOpenChange,
  onReplace,
  onStateChange,
  open,
  playId,
  roster,
  savesAtOnce,
  state,
  versionGroupSlug,
  warnings,
}: {
  /* Its battle forms and Z-Moves in this game. */
  battle: MemberBattle | null;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  /* Its latest moments; null for a member the Roster read none for. */
  moments: TeamMemberMomentsData | null;
  /* Moves it to a stored slot, 1 to 12, saying so through `report` or a toast. */
  onMove: (
    playPokemonId: string,
    toSlot: number,
    report?: ChangeReport,
  ) => void;
  onOpenChange: (open: boolean) => void;
  /* Opens the species picker to choose who takes its place. */
  onReplace: () => void;
  onStateChange: (state: TeamMemberSheetState) => void;
  open: boolean;
  playId: string;
  roster: readonly MainlinePlayTeamMember[];
  /* Each change saves as it is made (a phone), with no Save. */
  savesAtOnce: boolean;
  state: TeamMemberSheetState;
  versionGroupSlug: string | null;
  /* What the Play's rules say about it. */
  warnings: (RuleWarning & { key: string })[];
}) => {
  const id = useId();
  const playPokemonId = member.play_pokemon_id ?? "";
  const name = getPlayTeamMemberName(member);
  const canEdit = canEditTeamMember(member);
  const isEditing = state === "edit";
  const { battleForm, renderFormMenu } = useBattleFormPick(member, battle);
  const { options, state: optionsState } = useTeamMemberEditorOptions({
    formId: member.form_id,
    open: open && isEditing,
    playId,
    playPokemonId,
  });
  const supports = getTeamMemberEditorSupport(mechanics, {
    /* It reaches a Gigantamax form, so the Gigantamax Factor is offered. */
    canGigantamax:
      battle?.forms.some(
        (form) => form.mechanic === battleFormMechanics.dynamax,
      ) ?? false,
    hasGigantamaxFactor: member.has_gigantamax_factor === true,
  });
  const { last, leave, report } = useSheetChangeReport(
    open && isEditing && savesAtOnce,
  );
  const quick = useTeamMemberQuickEdit({
    member,
    options,
    playId,
    report,
    supports,
  });
  const draft = useTeamMemberDraftEdit({
    isActive: open && isEditing && !savesAtOnce,
    member,
    onMove,
    onSaved: () => onOpenChange(false),
    options,
    playId,
    supports,
  });
  const edit = savesAtOnce ? quick : draft;
  const actions = useTeamMemberActions({
    member,
    /* A form closes on any of them; a phone's sheet stays while it is here. */
    onDone: (outcome) => {
      if (outcome === "left" || !savesAtOnce) {
        onOpenChange(false);
      }
    },
    playId,
    report: savesAtOnce ? report : undefined,
  });

  const close = (nextOpen: boolean) => {
    if (draft.isSaving) {
      return;
    }

    if (!nextOpen && isEditing && savesAtOnce) {
      leave();
      quick.flush();
    }

    onOpenChange(nextOpen);
  };

  /* A typed field saves once it is left, or on Enter. */
  const commitTyped = () => {
    quick.commit("nickname");
    quick.commit("metLocation");
    quick.commit("metLevel");
    quick.commit("notes");
  };

  /* Its view reads as the battle form picked, its edit as it is stored. */
  const shownForm = isEditing ? null : battleForm;
  const shown = getShownTeamMember(member, shownForm);
  const types = shownForm ?? member;
  const gender = getTeamMemberGender(member, mechanics);
  const headFacts = isEditing
    ? savesAtOnce
      ? /* Its level is on the card already, to change. */
        [getTeamMemberIdentity(member)]
      : getTeamMemberMeta(member)
    : [
        ...getTeamMemberMeta(shown),
        gender ? <GenderIcon key="gender" gender={gender} labelled /> : null,
        /* The place says it is in reserve; only leaving needs the badge. */
        canEdit ? null : (
          <StatusBadge key="position" dot={false}>
            {getTeamMemberPosition(member)}
          </StatusBadge>
        ),
        member.is_shiny ? (
          <Badge key="shiny" variant="paper" size="sm" className="type-ink">
            <AppIcon icon={appIcons.product.shiny} />
            Shiny
          </Badge>
        ) : null,
      ];

  const headActions = !isEditing ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {renderFormMenu() ?? <span />}
      <TeamMemberActions
        member={member}
        onEdit={() => onStateChange("edit")}
        versionGroupSlug={versionGroupSlug}
      />
    </div>
  ) : savesAtOnce ? (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={`${id}-level`} className="copy-strong">
        Level
      </label>
      <NumberStepper
        id={`${id}-level`}
        label="Level"
        decreaseLabel="One level down"
        increaseLabel="One level up"
        min={1}
        max={100}
        value={quick.values.level}
        onStep={quick.stepLevel}
        onValueChange={(value) => quick.change("level", value)}
        onCommit={() => quick.commit("level")}
      />
    </div>
  ) : (
    <TeamMemberEditorActions
      actions={actions}
      member={member}
      options={options}
      onReplace={onReplace}
    />
  );

  const viewBody = (
    <TeamMemberRecord
      battle={battle}
      battleForm={battleForm}
      /* The head's own space is over it: its first part adds none. */
      className="*:first:mt-0 *:first:pt-0"
      mechanics={mechanics}
      member={member}
      notice={
        <RuleWarningsNote
          title="Breaks this Play's rules"
          warnings={warnings}
          className="mt-4.5"
        />
      }
    />
  );

  const editBody = (
    <>
      {/* Review hides the form, but Save still submits it. */}
      <div hidden={!savesAtOnce && draft.isReviewing}>
        <TeamMemberEditForm
          change={edit.change}
          edited={edit.edited}
          formId={`${id}-form`}
          id={id}
          member={member}
          onCommit={commitTyped}
          onSubmit={draft.save}
          optionsState={optionsState}
          roster={roster}
          savesAtOnce={savesAtOnce}
          supports={supports}
          values={edit.values}
        >
          {savesAtOnce ? (
            <>
              <RuleWarningsNote
                title="Breaks this Play's rules"
                warnings={warnings}
              />
              <TeamMemberQuickActions
                actions={actions}
                battleForms={
                  battle?.forms.length
                    ? "Battle forms"
                    : battle?.zCrystal
                      ? "Z-Moves"
                      : null
                }
                codexHref={
                  versionGroupSlug && member.species_slug
                    ? appRoutes.codexPokemonEntry(
                        versionGroupSlug,
                        member.species_slug,
                      )
                    : null
                }
                member={member}
                onMove={(toSlot) => onMove(playPokemonId, toSlot, report)}
                onReplace={onReplace}
                onShowBattleForms={() => onStateChange("view")}
                options={options}
                roster={roster}
              />
            </>
          ) : null}
        </TeamMemberEditForm>
      </div>
      {!savesAtOnce && draft.isReviewing ? (
        <TeamMemberEditorReview
          changes={draft.changes}
          id={id}
          onRevert={draft.revert}
        />
      ) : null}
      {!savesAtOnce && draft.error ? (
        <FieldError className="mt-4">{draft.error}</FieldError>
      ) : null}
    </>
  );

  return (
    <OverlaySheet
      open={open}
      onOpenChange={close}
      size="lg"
      step={state}
      tall={savesAtOnce && canEdit}
      title={name}
      description={canEdit ? getTeamMemberPlaceLabel(member) : undefined}
      meta={
        <div className="grid gap-2">
          <FactRow as="p" className="text-ink-2 copy-note" facts={headFacts} />
          <PokemonTypeList
            primaryType={types.primaryType}
            secondaryType={types.secondaryType}
            badgeDisplay="icon-label"
            badgeSize="sm"
            className="flex gap-1.5"
          />
        </div>
      }
      headBleed
      head={pokemonSheetHead({
        actions: headActions,
        imageUrl: getPlayTeamMemberImageUrl(shown),
        name,
        type:
          types.primaryType && isPokemonTypeSlug(types.primaryType.slug)
            ? types.primaryType.slug
            : null,
      })}
      footer={
        !isEditing ? undefined : savesAtOnce ? (
          <LastChangeFooter last={last} />
        ) : (
          <DraftFooter
            changeCount={draft.changes.length}
            formId={`${id}-form`}
            isReviewing={draft.isReviewing}
            isSaving={draft.isSaving}
            onCancel={() => close(false)}
            onReview={draft.toggleReview}
          />
        )
      }
    >
      {isEditing ? editBody : viewBody}
      {moments && (!isEditing || savesAtOnce) ? (
        <TeamMemberMoments {...moments} member={member} />
      ) : null}
      {actions.dialog}
    </OverlaySheet>
  );
};

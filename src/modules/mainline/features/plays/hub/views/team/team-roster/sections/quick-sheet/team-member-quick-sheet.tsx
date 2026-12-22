"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import { RuleWarningsNote } from "@/modules/mainline/features/plays/shared/components/rule-warnings-note";
import type { RuleWarning } from "@/modules/mainline/features/plays/shared/data/rule-checks";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getRosterSlotGroups } from "@/modules/mainline/features/plays/shared/utils/roster-moves";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { NumberStepper } from "@/shared/components/fields/number-stepper";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { SlotPicker } from "@/shared/components/choices/slot-picker";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/utils/cn";

import { useTeamMemberEditorOptions } from "../../client/use-team-member-editor-options";
import { useTeamMemberQuickEdit } from "../../client/use-team-member-quick-edit";
import type { ChangeReport } from "../../data/team-member-quick-edit";
import {
  getTeamMemberIdentity,
  getTeamMemberPlaceLabel,
} from "../../utils/team-member-display";
import {
  ChangeFormAction,
  EvolveAction,
  EvolvesNoFurther,
  useTeamMemberActions,
} from "../editor/team-member-editor-actions";
import { TeamMemberEditorDetailsStep } from "../editor/team-member-editor-details-step";
import { TeamMemberEditorMovesStep } from "../editor/team-member-editor-moves-step";
import { TeamMemberEditorNotesStep } from "../editor/team-member-editor-notes-step";
import { TeamMemberEditorWhoStep } from "../editor/team-member-editor-who-step";
import {
  TeamMemberMoments,
  type TeamMemberMomentsData,
} from "../selected-pokemon/team-member-moments";

const notEdited = () => false;

/*
 * A Pokémon of yours on a phone (the plan's "A Pokémon"): one tall sheet
 * where every fact changes in place and saves at once, each with Undo, so
 * there is no form, Save or Review changes: its footer says the last
 * change, with Undo. Its name stays beside the close, and its level has −
 * and + on its card. Evolve, Move (the twelve slots, no dragging) and Change form sit
 * in a row, and More holds Replace, Retire, its battle forms, Open in
 * Codex and Delete record. Then its moves, its details, who it is, its
 * notes and its latest moments. The computer keeps the editor.
 */
export const TeamMemberQuickSheet = ({
  battleForms,
  canGigantamax,
  mechanics,
  member,
  moments,
  onMove,
  onOpenChange,
  onReplace,
  onShowBattleForms,
  open,
  playId,
  roster,
  versionGroupSlug,
  warnings,
}: {
  /* What More's battle forms item says, when it has battle forms or Z-Moves. */
  battleForms: string | null;
  /* It reaches a Gigantamax form, so the Gigantamax Factor is offered. */
  canGigantamax: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  moments: TeamMemberMomentsData | null;
  /* Moves it to a stored slot, 1 to 12, at once, saying so through `report`. */
  onMove: (playPokemonId: string, toSlot: number, report: ChangeReport) => void;
  onOpenChange: (open: boolean) => void;
  /* Opens the species picker to choose who takes its place. */
  onReplace: () => void;
  /* Opens its profile, where its battle forms show. */
  onShowBattleForms: () => void;
  open: boolean;
  playId: string;
  roster: readonly MainlinePlayTeamMember[];
  versionGroupSlug: string | null;
  /* What the Play's rules say about it. */
  warnings: (RuleWarning & { key: string })[];
}) => {
  const id = useId();
  const router = useRouter();
  const playPokemonId = member.play_pokemon_id ?? "";
  const name = getPlayTeamMemberName(member);
  /* Its species under a nickname, or its form: what the name alone leaves out. */
  const identity = getTeamMemberIdentity(member);
  const [moveOpen, setMoveOpen] = useState(false);
  /* The last change, said in the footer while the sheet is open. */
  const [last, setLast] = useState<{
    message: string;
    tone: "failed" | "saved";
    undo?: () => void;
  } | null>(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
  });

  /*
   * While the sheet is open its footer says what changed, as a toast would
   * sit under the sheet. A save that lands once it has closed (a typed
   * field left as it closed) is said in a toast.
   */
  const report: ChangeReport = {
    failed: (message) => {
      if (openRef.current) {
        setLast({ message, tone: "failed" });
      } else {
        toast.error(message);
      }
    },
    saved: (message, undo) => {
      if (openRef.current) {
        setLast({
          message,
          tone: "saved",
          undo: undo
            ? () => {
                setLast(null);
                undo();
              }
            : undefined,
        });
      } else {
        toast.success(
          message,
          undo ? { action: { label: "Undo", onClick: undo } } : undefined,
        );
      }
    },
  };
  const { options, state: optionsState } = useTeamMemberEditorOptions({
    formId: member.form_id,
    open,
    playId,
    playPokemonId,
  });
  const edit = useTeamMemberQuickEdit({
    canGigantamax,
    mechanics,
    member,
    options,
    playId,
    report,
  });
  const actions = useTeamMemberActions({
    member,
    onDone: (outcome) => {
      if (outcome === "left") {
        onOpenChange(false);
      }
    },
    playId,
    report,
  });
  const evolutions = options?.evolutions ?? [];
  const codexHref =
    versionGroupSlug && member.species_slug
      ? appRoutes.codexPokemonEntry(versionGroupSlug, member.species_slug)
      : null;
  const primaryType =
    member.primaryType && isPokemonTypeSlug(member.primaryType.slug)
      ? member.primaryType.slug
      : null;
  const stepProps = {
    change: edit.change,
    edited: notEdited,
    id,
    values: edit.values,
  };

  const close = (nextOpen: boolean) => {
    if (!nextOpen) {
      openRef.current = false;
      edit.flush();
      setMoveOpen(false);
      setLast(null);
    }

    onOpenChange(nextOpen);
  };

  /* A typed field saves once it is left, or on Enter. */
  const commitTyped = () => {
    edit.commit("nickname");
    edit.commit("metLocation");
    edit.commit("metLevel");
    edit.commit("notes");
  };

  return (
    <OverlaySheet
      open={open}
      onOpenChange={close}
      tall
      title={name}
      description={getTeamMemberPlaceLabel(member)}
      meta={
        <div className="grid gap-2">
          {identity ? <p className="text-ink-2 copy-note">{identity}</p> : null}
          <PokemonTypeList
            primaryType={member.primaryType}
            secondaryType={member.secondaryType}
            badgeDisplay="icon-label"
            badgeSize="sm"
            className="flex gap-1.5"
          />
        </div>
      }
      footer={
        <div className="flex min-h-9 w-full items-center gap-3 max-md:min-h-11">
          <p
            role="status"
            className={cn(
              "copy-note mr-auto inline-flex min-w-0 items-center gap-2",
              last?.tone === "failed" ? "text-danger-deep" : "text-ink-2",
            )}
          >
            {last ? (
              <AppIcon
                icon={
                  last.tone === "failed"
                    ? appIcons.status.error
                    : appIcons.status.active
                }
                className={last.tone === "failed" ? "text-danger" : "text-ok"}
              />
            ) : null}
            {last?.message ?? "Each change saves as you make it."}
          </p>
          {last?.undo ? (
            <Button type="button" variant="secondary" onClick={last.undo}>
              Undo
            </Button>
          ) : null}
        </div>
      }
      headBleed
      head={pokemonSheetHead({
        imageUrl: getPlayTeamMemberImageUrl(member),
        name,
        type: primaryType,
        actions: (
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
              value={edit.values.level}
              onStep={edit.stepLevel}
              onValueChange={(value) => edit.change("level", value)}
              onCommit={() => edit.commit("level")}
            />
          </div>
        ),
      })}
    >
      <form
        className="grid gap-6"
        onBlur={commitTyped}
        onKeyDown={(event) => {
          /* Enter in a one-line field saves it; a note keeps its new line. */
          if (
            event.key === "Enter" &&
            event.target instanceof HTMLInputElement
          ) {
            event.preventDefault();
            commitTyped();
          }
        }}
        onSubmit={(event) => event.preventDefault()}
      >
        <RuleWarningsNote
          title="Breaks this Play's rules"
          warnings={warnings}
        />

        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <EvolveAction
              disabled={actions.isPending || !options}
              evolutions={evolutions}
              onEvolve={actions.evolve}
            />
            <Button
              type="button"
              variant="secondary"
              aria-expanded={moveOpen}
              aria-controls={`${id}-move`}
              onClick={() => setMoveOpen((current) => !current)}
            >
              <AppIcon icon={appIcons.actions.move} inline="start" />
              Move
            </Button>
            <ChangeFormAction
              disabled={actions.isPending}
              forms={options?.forms ?? []}
              onChange={actions.changeForm}
            />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label="More actions"
                    className="ml-auto"
                    disabled={actions.isPending}
                  />
                }
              >
                <AppIcon icon={appIcons.actions.more} />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-auto min-w-52"
                stepTitle={name}
              >
                <DropdownMenuItem onClick={onReplace}>
                  <AppIcon icon={appIcons.product.replaced} />
                  Replace
                </DropdownMenuItem>
                <DropdownMenuItem onClick={actions.askRetire}>
                  <AppIcon icon={appIcons.product.retired} />
                  Retire
                </DropdownMenuItem>
                {battleForms ? (
                  <DropdownMenuItem onClick={onShowBattleForms}>
                    <AppIcon icon={appIcons.product.form} />
                    {battleForms}
                  </DropdownMenuItem>
                ) : null}
                {codexHref ? (
                  <DropdownMenuItem onClick={() => router.push(codexHref)}>
                    <AppIcon icon={appIcons.modules.codex} />
                    Open in Codex
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={actions.askDelete}
                >
                  <AppIcon icon={appIcons.actions.delete} />
                  Delete record
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {options && !evolutions.length ? (
            <EvolvesNoFurther species={member.species_name ?? "It"} />
          ) : null}
        </div>

        {moveOpen ? (
          <div id={`${id}-move`}>
            <SheetSection title="Move to">
              <SlotPicker
                ariaLabel={`Move ${name} to`}
                groups={getRosterSlotGroups(
                  roster,
                  playPokemonId,
                  member.slot ?? 0,
                )}
                selected={member.slot}
                onPick={(slot) => {
                  if (slot !== member.slot) {
                    onMove(playPokemonId, slot, report);
                  }
                }}
              />
            </SheetSection>
          </div>
        ) : null}

        {options ? (
          <TeamMemberEditorMovesStep
            change={edit.change}
            edited={notEdited}
            member={member}
            options={options}
            values={edit.values}
          />
        ) : null}
        <TeamMemberEditorDetailsStep
          {...stepProps}
          member={member}
          optionsState={optionsState}
          supports={edit.supports}
        />
        <TeamMemberEditorWhoStep
          {...stepProps}
          member={member}
          supportsGender={edit.supports.gender}
          supportsGigantamax={edit.supports.gigantamax}
          withSpeciesAndLevel={false}
        />
        <TeamMemberEditorNotesStep {...stepProps} />
      </form>
      {moments ? <TeamMemberMoments {...moments} member={member} /> : null}
      {actions.dialog}
    </OverlaySheet>
  );
};

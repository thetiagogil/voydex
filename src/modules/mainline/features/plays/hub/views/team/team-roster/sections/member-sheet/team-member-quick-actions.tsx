"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { TeamMemberEditorOptions } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

import {
  ChangeFormAction,
  EvolveAction,
  EvolvesNoFurther,
  type TeamMemberActionsState,
} from "../editor/team-member-editor-actions";
import { TeamMemberEditorWhereStep } from "../editor/team-member-editor-where-step";

/*
 * A phone's row of actions in the Pokémon sheet: Evolve, Move (the twelve
 * slots, opened under the row, no dragging) and Change form, and More with
 * Replace, Retire, its battle forms, Open in Codex and Delete record.
 */
export const TeamMemberQuickActions = ({
  actions,
  battleForms,
  codexHref,
  member,
  onMove,
  onReplace,
  onShowBattleForms,
  options,
  roster,
}: {
  actions: TeamMemberActionsState;
  /* What More's battle forms item says, when it has battle forms or Z-Moves. */
  battleForms: string | null;
  codexHref: string | null;
  member: MainlinePlayTeamMember;
  /* Moves it to a stored slot, 1 to 12, at once. */
  onMove: (toSlot: number) => void;
  onReplace: () => void;
  /* Shows its view, where its battle forms are. */
  onShowBattleForms: () => void;
  /* Null while what it can become loads. */
  options: TeamMemberEditorOptions | null;
  roster: readonly MainlinePlayTeamMember[];
}) => {
  const moveId = useId();
  const router = useRouter();
  const [moveOpen, setMoveOpen] = useState(false);
  const evolutions = options?.evolutions ?? [];

  return (
    <>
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
            aria-controls={moveId}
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
              stepTitle={getPlayTeamMemberName(member)}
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
        <div id={moveId}>
          <TeamMemberEditorWhereStep
            title="Move to"
            member={member}
            onPick={(slot) => {
              if (slot !== member.slot) {
                onMove(slot);
              }
            }}
            roster={roster}
            slot={member.slot ?? 0}
          />
        </div>
      ) : null}
    </>
  );
};

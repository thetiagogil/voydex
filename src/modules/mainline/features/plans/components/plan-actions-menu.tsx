"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  PlayTeamsDialog,
  usePlayTeamsDialog,
} from "@/modules/mainline/shared/components/play-teams-dialog";
import {
  type OwnedAction,
  OwnedActionsMenu,
} from "@/modules/mainline/shared/components/owned-actions-menu";
import { deletePlanAction } from "@/modules/mainline/features/plans/client/delete-plan-action";
import { readPlanFollowersAction } from "@/modules/mainline/features/plans/client/plan-followers-action";
import { setPlanArchivedAction } from "@/modules/mainline/features/plans/client/plan-archive-action";
import { renamePlanAction } from "@/modules/mainline/features/plans/client/plan-rename-action";
import { appIcons } from "@/shared/components/labels/app-icon";

export type PlanActionsPlan = {
  id: string;
  isArchived: boolean;
  linkedPlayCount: number;
  name: string;
};

type PlanActionsMenuProps = {
  /*
   * Why Archive waits, such as unsaved changes in the Planner; Archive is
   * disabled while it's set.
   */
  archiveBlockedReason?: string;
  /* Where the menu sits: a card's corner, or the Planner's button row. */
  placement: "card" | "planner";
  plan: PlanActionsPlan;
  /*
   * Renames where the caller keeps the name (the Planner, whose title opens
   * it too); without it Rename opens its own dialog.
   */
  onRename?: () => void;
  /* Share: a link to the team, beside See Plays. */
  onShare?: () => void;
};

/*
 * One Plan's actions behind one button, grouped by what they do: See Plays
 * and Share to go and look; Rename and Archive (or Restore, for an archived
 * Plan, which can't be changed) to change it; and Delete, which asks first and says
 * what goes with it. Deleting from the Planner goes back to Plans.
 */
export const PlanActionsMenu = ({
  archiveBlockedReason,
  onRename,
  onShare,
  placement,
  plan,
}: PlanActionsMenuProps) => {
  const router = useRouter();
  const [isWorking, startWorking] = useTransition();
  const plays = usePlayTeamsDialog(() => readPlanFollowersAction(plan.id));

  const toggleArchived = () =>
    startWorking(async () => {
      const result = await setPlanArchivedAction(plan.id, !plan.isArchived);

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(
        `${plan.name} ${plan.isArchived ? "restored" : "archived"}`,
      );
    });

  const lookActions: OwnedAction[] = [];

  if (plan.linkedPlayCount) {
    lookActions.push({
      type: "action",
      icon: appIcons.views.mainline.plays,
      label: "See Plays",
      onSelect: plays.show,
    });
  }

  if (onShare) {
    lookActions.push({
      type: "action",
      icon: appIcons.actions.share,
      label: "Share",
      onSelect: onShare,
    });
  }

  const changeActions: OwnedAction[] = plan.isArchived
    ? [
        {
          type: "action",
          icon: appIcons.actions.restore,
          label: "Restore",
          onSelect: toggleArchived,
        },
      ]
    : [
        onRename
          ? { type: "rename", onOpen: onRename }
          : {
              type: "rename",
              placeholder: "For example, Mono Water team",
              onRename: async (name) => {
                const result = await renamePlanAction(plan.id, name);

                return result.status === "error" ? result.message : null;
              },
            },
        {
          type: "action",
          blockedReason: archiveBlockedReason,
          icon: appIcons.product.archived,
          label: "Archive",
          onSelect: toggleArchived,
        },
      ];

  return (
    <>
      <OwnedActionsMenu
        kind="Plan"
        name={plan.name}
        isWorking={isWorking}
        variant={placement === "card" ? "ghost" : "secondary"}
        groups={[
          lookActions,
          changeActions,
          [
            {
              type: "delete",
              losses: `Its Pokémon and their builds go with it.${
                plan.linkedPlayCount
                  ? ` The ${plan.linkedPlayCount === 1 ? "Play that follows it stops" : `${plan.linkedPlayCount} Plays that follow it stop`} comparing against it.`
                  : ""
              }`,
              onDelete: async () => {
                const result = await deletePlanAction(plan.id);

                if (result.status === "error") return result.message;

                if (placement === "planner") {
                  router.push(appRoutes.mainlinePlans);
                }

                return null;
              },
            },
          ],
        ]}
      />

      <PlayTeamsDialog
        dialog={plays.dialog}
        title="Plays following this Plan"
        description="Each Play's team now. Open one to go to it."
        empty="No Play follows this Plan yet."
      />
    </>
  );
};

"use client";

import { Fragment, useState } from "react";
import { toast } from "sonner";

import { NameDialog } from "@/modules/mainline/shared/components/name-dialog";
import {
  AppIcon,
  type AppIconComponent,
  appIcons,
} from "@/shared/components/labels/app-icon";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Spinner } from "@/shared/components/ui/spinner";

type PlainAction = {
  /* Why it waits, such as unsaved changes: it's disabled while this is set. */
  blockedReason?: string;
  icon: AppIconComponent;
  label: string;
  onSelect: () => void;
  type: "action";
};

type RenameAction = { type: "rename" } & (
  | {
      /* Saves the name; a message keeps the dialog open and shows it. */
      onRename: (name: string) => Promise<string | null>;
      placeholder?: string;
    }
  /* Where the page keeps the name and has the dialog itself. */
  | { onOpen: () => void }
);

type DeleteAction = {
  /* What goes with it. The menu adds that it can't be undone. */
  losses: string;
  /* Deletes it; a message keeps the confirm open and shows it. */
  onDelete: () => Promise<string | null>;
  type: "delete";
};

export type OwnedAction = DeleteAction | PlainAction | RenameAction;

const ActionRow = ({ blockedReason, icon, label, onSelect }: PlainAction) => {
  const row = (
    <DropdownMenuItem disabled={Boolean(blockedReason)} onClick={onSelect}>
      <AppIcon icon={icon} />
      {label}
    </DropdownMenuItem>
  );

  /* A disabled item takes no pointer, so its reason sits on a wrapper. */
  return blockedReason ? (
    <IconTip
      label={blockedReason}
      trigger={<div role="presentation">{row}</div>}
    />
  ) : (
    row
  );
};

/*
 * The "⋯" of a thing you own, a Play, a Plan or a saved setup: its actions in groups, a
 * line between two groups. Rename and Delete are the menu's own, with their
 * words, the dialog each opens and what they say once done. A thing that is
 * deleted somewhere else leaves Delete out.
 */
export const OwnedActionsMenu = ({
  groups,
  isWorking,
  kind,
  name,
  variant = "ghost",
}: {
  /* From the top. A group with nothing in it takes no line. */
  groups: OwnedAction[][];
  /* An action is on its way: the button waits. */
  isWorking: boolean;
  kind: "Plan" | "Play" | "Setup";
  name: string;
  /* `ghost` on a card, `secondary` in a row of buttons. */
  variant?: "ghost" | "secondary";
}) => {
  const [open, setOpen] = useState<"delete" | "rename" | null>(null);
  const actions = groups.flat();
  const rename = actions.find((action) => action.type === "rename");
  const remove = actions.find((action) => action.type === "delete");

  const renderAction = (action: OwnedAction) => {
    switch (action.type) {
      case "rename":
        return (
          <DropdownMenuItem
            key="rename"
            onClick={() =>
              "onOpen" in action ? action.onOpen() : setOpen("rename")
            }
          >
            <AppIcon icon={appIcons.actions.edit} />
            Rename
          </DropdownMenuItem>
        );
      case "delete":
        return (
          <DropdownMenuItem
            key="delete"
            variant="destructive"
            onClick={() => setOpen("delete")}
          >
            <AppIcon icon={appIcons.actions.clear} />
            Delete
          </DropdownMenuItem>
        );
      case "action":
        return <ActionRow key={action.label} {...action} />;
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant={variant}
              size="icon"
              aria-label={`${name}: more actions`}
              disabled={isWorking}
            />
          }
        >
          {isWorking ? <Spinner /> : <AppIcon icon={appIcons.actions.more} />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-52">
          {groups
            .filter((group) => group.length)
            .map((group, index) => (
              <Fragment key={index}>
                {index ? <DropdownMenuSeparator /> : null}
                {group.map(renderAction)}
              </Fragment>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {open === "rename" && rename && "onRename" in rename ? (
        <NameDialog
          open
          onOpenChange={() => setOpen(null)}
          initialName={name}
          label={`${kind} name`}
          placeholder={rename.placeholder}
          title={`Rename ${kind}`}
          submitLabel="Rename"
          onSubmit={async (next) => {
            const message = await rename.onRename(next);

            if (!message) toast.success(`Renamed to ${next}`);

            return message;
          }}
        />
      ) : null}

      {remove ? (
        <ConfirmDialog
          open={open === "delete"}
          onOpenChange={(next) => setOpen(next ? "delete" : null)}
          title={`Delete ${name}?`}
          description={`${remove.losses} This can't be undone.`}
          confirmLabel={`Delete ${kind}`}
          onConfirm={async () => {
            const message = await remove.onDelete();

            if (!message) toast.success(`${name} deleted`);

            return message;
          }}
        />
      ) : null}
    </>
  );
};

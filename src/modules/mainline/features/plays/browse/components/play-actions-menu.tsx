"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { setPlayArchivedAction } from "@/modules/mainline/features/plays/shared/client/play-archive-action";
import { updatePlayHeaderFieldAction } from "@/modules/mainline/features/plays/shared/client/play-header-action";
import {
  readPlayStatuses,
  type PlayStatusOption,
} from "@/modules/mainline/features/plays/shared/client/play-statuses-reader";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { OwnedActionsMenu } from "@/modules/mainline/shared/components/owned-actions-menu";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { appIcons } from "@/shared/components/labels/app-icon";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Button } from "@/shared/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
  FieldSet,
} from "@/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Spinner } from "@/shared/components/ui/spinner";

type PlayActionsPlay = {
  id: string;
  name: string;
  statusId: number | null;
};

/*
 * A Play's status as every option in a list: pick one and Save. The
 * statuses are read when it opens. A change joins the Play's History, as
 * it does from the Play's own head.
 */
const PlayStatusDialog = ({
  onOpenChange,
  play,
  statuses,
}: {
  onOpenChange: (open: boolean) => void;
  play: PlayActionsPlay;
  /* Every status, once read; an error says why they aren't there. */
  statuses: PlayStatusOption[] | string | null;
}) => {
  const [value, setValue] = useState(play.statusId ?? 0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const error = saveError ?? (typeof statuses === "string" ? statuses : null);

  const save = () =>
    startSaving(async () => {
      const result = await updatePlayHeaderFieldAction({
        change: { field: "status", statusId: value },
        playId: play.id,
      });

      if (result.status === "error") {
        setSaveError(result.message);
        return;
      }

      onOpenChange(false);
      toast.success("Status saved");
    });

  return (
    <OverlayDialog
      open
      onOpenChange={(next) => {
        if (!isSaving) onOpenChange(next);
      }}
      title="Status"
      description={play.name}
      form={{
        onSubmit: (event) => {
          event.preventDefault();
          if (value !== play.statusId) save();
        },
      }}
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={isSaving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={value === play.statusId}
            pending={isSaving}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        {Array.isArray(statuses) ? (
          <FieldSet>
            <RadioGroup
              aria-label="Status"
              value={String(value)}
              onValueChange={(next) => {
                setValue(Number(next));
                setSaveError(null);
              }}
            >
              {statuses.map((status) => (
                <FieldLabel key={status.id} className="cursor-pointer">
                  <Field orientation="horizontal" className="min-h-12 gap-3">
                    <RadioGroupItem value={String(status.id)} />
                    <FieldContent>
                      <span className="copy-strong">{status.name}</span>
                    </FieldContent>
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
          </FieldSet>
        ) : typeof statuses === "string" ? null : (
          <Spinner className="text-progress size-6 justify-self-center" />
        )}
        {error ? <FieldError>{error}</FieldError> : null}
      </div>
    </OverlayDialog>
  );
};

/*
 * One Play's quick changes from its row, behind one button: Rename and
 * Change status, then Archive, which hides it from your lists (its toast can
 * undo it). Deleting stays in the Play's settings, where it says what goes.
 */
export const PlayActionsMenu = ({ play }: { play: PlayActionsPlay }) => {
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [statuses, setStatuses] = useState<PlayStatusOption[] | string | null>(
    null,
  );
  const [isArchiving, startArchiving] = useTransition();

  /* Change status reads the statuses as it opens; its dialog waits for them. */
  const openStatus = () => {
    setIsStatusOpen(true);

    if (Array.isArray(statuses)) return;

    setStatuses(null);
    getLocalQueryClient()
      .then(readPlayStatuses)
      .then(setStatuses)
      .catch(() => setStatuses("Unable to load the statuses."));
  };

  const setArchived = async (archived: boolean) => {
    const result = await setPlayArchivedAction({ archived, playId: play.id });

    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }

    return true;
  };

  const archive = () =>
    startArchiving(async () => {
      if (!(await setArchived(true))) return;

      toast.success(`${play.name} archived`, {
        action: {
          label: "Undo",
          onClick: () => {
            void setArchived(false).then((restored) => {
              if (restored) toast.success(`${play.name} restored`);
            });
          },
        },
      });
    });

  return (
    <>
      <OwnedActionsMenu
        kind="Play"
        name={play.name}
        isWorking={isArchiving}
        groups={[
          [
            {
              type: "rename",
              onRename: async (name) => {
                const result = await updatePlayHeaderFieldAction({
                  change: { field: "name", name },
                  playId: play.id,
                });

                return result.status === "error" ? result.message : null;
              },
            },
            {
              type: "action",
              icon: appIcons.status.ready,
              label: "Change status",
              onSelect: openStatus,
            },
          ],
          [
            {
              type: "action",
              icon: appIcons.product.archived,
              label: "Archive",
              onSelect: archive,
            },
          ],
        ]}
      />

      {isStatusOpen ? (
        <PlayStatusDialog
          play={play}
          statuses={statuses}
          onOpenChange={setIsStatusOpen}
        />
      ) : null}
    </>
  );
};

/* A Plays row's "⋯", for a Play that has an id. */
export const PlayRowActions = ({ play }: { play: PlayBrowseItem }) =>
  play.play_id ? (
    <PlayActionsMenu
      play={{
        id: play.play_id,
        name: play.play_name ?? "Untitled Play",
        statusId: play.status_id,
      }}
    />
  ) : null;

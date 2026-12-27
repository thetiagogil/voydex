"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import { RestorePlayButton } from "@/modules/mainline/features/plays/shared/components/restore-play-button";
import { setPlayArchivedAction } from "@/modules/mainline/features/plays/shared/client/play-archive-action";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { SettingsRow } from "@/shared/components/rows/settings-row";

import { deletePlayAction } from "../../client/play-settings-actions";

/*
 * Archive or delete (v3 `settings` last card). Archiving hides the Play from
 * your lists and leaves you here, where the row now offers Restore (the
 * toast has Undo too);
 * deleting removes it and everything recorded in it, so it asks first.
 */
export const PlaySettingsDangerSection = ({
  isArchived,
  playId,
  playName,
}: {
  isArchived: boolean;
  playId: string;
  playName: string;
}) => {
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isArchiving, startArchiving] = useTransition();
  const row = useRef<HTMLDivElement>(null);
  const wasArchived = useRef(isArchived);
  /* Pressed here, not on the banner over the page, which restores too. */
  const pressedHere = useRef(false);

  /*
   * Archive and Restore take each other's place, so the focus of the one
   * just pressed goes on to the other instead of being lost.
   */
  useEffect(() => {
    if (wasArchived.current === isArchived) return;

    wasArchived.current = isArchived;

    if (pressedHere.current && document.activeElement === document.body) {
      row.current?.querySelector("button")?.focus({ preventScroll: true });
    }

    pressedHere.current = false;
  }, [isArchived]);

  const restore = () => {
    pressedHere.current = true;
    void setPlayArchivedAction({ archived: false, playId }).then((result) => {
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
    });
  };

  const archive = () => {
    startArchiving(async () => {
      const result = await setPlayArchivedAction({ archived: true, playId });

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(`${playName} archived`, {
        action: { label: "Undo", onClick: restore },
      });
    });
  };

  const remove = async () => {
    const result = await deletePlayAction({ playId });

    if (result.status === "error") return result.message;

    toast.success(`${playName} deleted`);
    router.push(appRoutes.mainlinePlays);

    return null;
  };

  return (
    <DetailSectionCard id="archive" title="Archive or delete">
      <div
        ref={row}
        onClickCapture={() => {
          pressedHere.current = true;
        }}
        className="contents"
      >
        {isArchived ? (
          <SettingsRow
            title="Restore this Play"
            description="It's archived: hidden from Home and your list of Plays. Restore puts it back."
          >
            <RestorePlayButton playId={playId} playName={playName} />
          </SettingsRow>
        ) : (
          <SettingsRow
            title="Archive this Play"
            description="Hides it from Home and your list of Plays. You can restore it any time."
          >
            <Button
              type="button"
              variant="secondary"
              pending={isArchiving}
              onClick={archive}
            >
              Archive
            </Button>
          </SettingsRow>
        )}
      </div>
      <SettingsRow
        title="Delete this Play"
        description="Removes the Play and everything recorded in it: team, Story, Pokédex and History. This can't be undone."
      >
        <Button
          type="button"
          variant="destructive"
          onClick={() => setIsConfirmOpen(true)}
        >
          Delete Play
        </Button>
      </SettingsRow>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Delete ${playName}?`}
        description="Its team, Story, Pokédex and History go with it. This can't be undone. To keep it out of the way instead, archive it."
        confirmLabel="Delete Play"
        onConfirm={remove}
      />
    </DetailSectionCard>
  );
};

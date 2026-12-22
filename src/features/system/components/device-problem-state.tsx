"use client";

import { useState } from "react";

import { SystemState } from "@/features/system/components/system-state";
import type { DeviceProblem } from "@/platform/local-db/prepare-device";
import { forgetReleaseCopy } from "@/platform/offline/release-copy";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Button } from "@/shared/components/ui/button";

const problemCopy: Record<
  DeviceProblem | "failed",
  { description: string; title: string }
> = {
  "app-outdated": {
    description:
      "A newer version already updated the data on this device. Reload to get it. Your Plays are safe.",
    title: "Voydex needs a reload",
  },
  failed: {
    description:
      "Something stopped Voydex opening the data on this device. Try again.",
    title: "Your Plays didn't open",
  },
  "needs-fresh-start": {
    description:
      "This version of Voydex can't read the data saved on this device. Starting fresh deletes the Plays saved here.",
    title: "This device needs a fresh start",
  },
  offline: {
    description:
      "Voydex needs the internet once to set up on this device. Connect, then try again.",
    title: "You're offline",
  },
  "storage-full": {
    description:
      "This device has no room left for Voydex's data. Free up some space, then try again.",
    title: "This device is full",
  },
  "update-failed": {
    description:
      "Voydex couldn't update the data on this device, and left it as it was. Try again.",
    title: "The update didn't finish",
  },
};

/* The reload comes from the server, not from the older copy on the device. */
const reloadNewest = async () => {
  await forgetReleaseCopy().catch(() => undefined);
  window.location.reload();
};

/* Starting fresh deletes every Play on the device, so it asks first. */
const StartFreshButton = ({ onConfirm }: { onConfirm: () => void }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        Start fresh
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete the Plays on this device?"
        description="Everything Voydex saved on this device goes. This can't be undone."
        cancelLabel="Keep them"
        confirmLabel="Delete and start fresh"
        onConfirm={onConfirm}
      />
    </>
  );
};

/*
 * Why the device data didn't open: offline, full, an update, an older app, or a
 * fresh start.
 */
export const DeviceProblemState = ({
  onRetry,
  onStartFresh,
  problem,
}: {
  onRetry: () => void;
  onStartFresh: () => void;
  problem: DeviceProblem | "failed";
}) => {
  const copy = problemCopy[problem];
  const outdated = problem === "app-outdated";
  const retry = (
    <Button
      type="button"
      variant={problem === "needs-fresh-start" ? "secondary" : "default"}
      onClick={outdated ? () => void reloadNewest() : onRetry}
    >
      <AppIcon icon={appIcons.actions.retry} inline="start" />
      {outdated ? "Reload" : "Try again"}
    </Button>
  );

  return (
    <SystemState
      title={copy.title}
      description={copy.description}
      actions={
        problem === "needs-fresh-start" ? (
          <>
            <StartFreshButton onConfirm={onStartFresh} />
            {retry}
          </>
        ) : (
          retry
        )
      }
    />
  );
};

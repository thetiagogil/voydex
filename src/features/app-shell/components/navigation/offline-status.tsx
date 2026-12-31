"use client";

import { useState } from "react";

import { tourTarget } from "@/config/tour";
import { useOfflineData } from "@/platform/offline/use-offline-data";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import {
  OfflineDataDialog,
  type OfflineDataState,
} from "@/shared/components/overlays/offline-data-dialog";
import { ProgressDonut } from "@/shared/components/labels/progress-donut";
import { Button } from "@/shared/components/ui/button";
import { useOnline } from "@/shared/hooks/use-online";
import { cn } from "@/shared/utils/cn";

/*
 * What Voydex keeps for offline, on the bar on every page, only while there
 * is something to say: a pill with a ring and the figure while the games,
 * their moves and the Pokémon pictures download in the background, the
 * offline mark while there is no connection, and a warning when the device
 * is full. Once everything is on the device it goes; Settings keeps the
 * same dialog.
 */

const labels: Record<OfflineDataState, string> = {
  checking: "Offline data: checking",
  downloading: "Offline data: downloading",
  full: "Offline data: out of room",
  offline: "You're offline",
  ready: "Offline data: ready",
};

const StatusMark = ({
  onRed = false,
  percent,
  state,
}: {
  /* On the red bar's dark pill, where blue is hard to see: drawn in white. */
  onRed?: boolean;
  percent: number;
  state: OfflineDataState;
}) => {
  if (state === "offline") {
    return <AppIcon icon={appIcons.status.offline} size="md" />;
  }

  if (state === "full") {
    return <AppIcon icon={appIcons.status.warning} size="md" />;
  }

  if (state === "ready") {
    return (
      <AppIcon
        icon={appIcons.status.ready}
        size="md"
        className={cn(!onRed && "text-calm")}
      />
    );
  }

  return (
    <ProgressDonut
      size="xs"
      tone={onRed ? "white" : "progress"}
      value={percent}
      className="size-5"
    />
  );
};

export const OfflineStatus = () => {
  const online = useOnline();
  const [open, setOpen] = useState(false);
  const data = useOfflineData(online, open);
  const { percent, state } = data;

  /* Settled: nothing to say on the bar. An open dialog stays until closed. */
  if ((state === "ready" || state === "checking") && !open) return null;

  const busy = state === "downloading";

  return (
    <OfflineDataDialog
      counts={data.counts}
      onDownloadNow={data.downloadNow}
      onOpenChange={setOpen}
      open={open}
      state={state}
      usageBytes={data.usageBytes}
      waitingForWifi={data.waitingForWifi}
      trigger={
        /*
         * While it downloads, a pill with the ring and the figure, so it
         * reads as busy; round with its mark otherwise.
         */
        <Button
          variant="well"
          size={busy ? "default" : "icon"}
          /* On a tablet the bar keeps its room for the sections: the ring alone. */
          className={cn(busy && "max-lg:w-9 max-lg:px-0")}
          aria-label={
            busy ? `${labels.downloading}, ${percent}%` : labels[state]
          }
          data-offline-status={state}
          /* Waiting for Wi-Fi, nothing downloads: its note would be wrong. */
          {...(busy && !data.waitingForWifi
            ? tourTarget("nav-download")
            : null)}
        >
          <StatusMark onRed percent={percent} state={state} />
          {busy ? (
            <span aria-hidden className="tabular-nums max-lg:hidden">
              {percent}%
            </span>
          ) : null}
        </Button>
      }
    />
  );
};

/*
 * Phones: the same news on the You tab, where its row on the You page opens
 * the dialog: what it says, read after the tab's name, or null once
 * everything is on the device.
 */
export const useOfflineTabStatus = () => {
  const online = useOnline();
  const { percent, state, waitingForWifi } = useOfflineData(online, false);

  if (state === "ready" || state === "checking") return null;

  return {
    label:
      state === "downloading"
        ? `${labels.downloading}, ${percent}%`
        : labels[state],
    percent,
    state,
    waitingForWifi,
  };
};

/* The status's small mark on your icon: the ring, or the offline or warning mark. */
export const OfflineTabMark = ({
  percent,
  state,
}: {
  percent: number;
  state: OfflineDataState;
}) => (
  <span
    aria-hidden
    data-offline-mark={state}
    className="bg-surface absolute -right-2 -bottom-1 grid size-5 place-items-center rounded-full [&_svg]:size-3.5!"
  >
    <StatusMark percent={percent} state={state} />
  </span>
);

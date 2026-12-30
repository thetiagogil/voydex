"use client";

import type { ReactNode } from "react";

import { DeviceGate } from "@/features/system/components/device-gate";
import { NewDeviceTrainer } from "@/features/settings/components/trainer-gate";
import type { LocalDb } from "@/platform/local-db/local-db";

import { opensOnFirstPage } from "./first-page";
import { prepareMainlineTabs as prepareTabsAgain } from "./prepare-mainline-tabs";

/*
 * Mainline's tabs, loaded with the code that reads them only when the gate
 * gets them ready, so a page outside Mainline doesn't download it first.
 */
const prepareMainlineTabs = async (db: LocalDb) => {
  const { prepareMainlineTabs: prepare } =
    await import("@/modules/mainline/public-page-reads");

  await prepare(db);
};

/*
 * The app's device gate, getting Mainline's tabs ready before they open. A
 * new device picks its trainer meanwhile.
 */
export const AppDeviceGate = ({ children }: { children: ReactNode }) => (
  <DeviceGate
    opensOnPrepared={() => opensOnFirstPage(window.location.pathname)}
    prepare={prepareMainlineTabs}
    newDeviceStep={({ onDone, start }) => (
      <NewDeviceTrainer
        prepare={prepareTabsAgain}
        start={start}
        onDone={onDone}
      />
    )}
  >
    {children}
  </DeviceGate>
);

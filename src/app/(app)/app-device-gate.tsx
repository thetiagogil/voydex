"use client";

import { useEffect, type ComponentProps, type ReactNode } from "react";

import { DeviceGate } from "@/features/system/components/device-gate";
import { NewDeviceTrainer } from "@/features/settings/components/trainer-gate";
import { fetchGameCatalogue } from "@/modules/reference/features/games/client/game-catalogue";
import type { LocalDb } from "@/platform/local-db/local-db";

import { opensOnFirstPage } from "./first-page";
import { prepareMainlineTabs as prepareTabsAgain } from "./prepare-mainline-tabs";

const loadMainlineTabs = () => import("@/modules/mainline/public-page-reads");

/*
 * Mainline's tabs, loaded with the code that reads them only when the gate
 * gets them ready, so a page outside Mainline doesn't download it first.
 */
const prepareMainlineTabs = async (db: LocalDb) => {
  const { prepareMainlineTabs: prepare } = await loadMainlineTabs();

  await prepare(db);
};

/*
 * A new device's trainer step. The device takes seconds to get ready behind
 * it, so what Home needs next downloads meanwhile, not after: the code that
 * reads the tabs and the list of games.
 */
const NewDeviceStep = (props: ComponentProps<typeof NewDeviceTrainer>) => {
  useEffect(() => {
    void loadMainlineTabs().catch(() => undefined);
    void fetchGameCatalogue().catch(() => undefined);
  }, []);

  return <NewDeviceTrainer {...props} />;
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
      <NewDeviceStep prepare={prepareTabsAgain} start={start} onDone={onDone} />
    )}
  >
    {children}
  </DeviceGate>
);

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  beganOnNewDevice,
  endFirstVisit,
  isFirstVisit,
  openDeviceEarly,
} from "@/platform/local-db/open-early";
import { openLocalDb } from "@/platform/local-db/open-local-db";

const device = vi.hoisted(() => ({ exists: false }));

vi.mock("@/platform/local-db/start-local-db", () => ({
  isDeviceNew: async () => !device.exists,
}));
vi.mock("@/platform/local-db/open-local-db", () => ({
  openLocalDb: vi.fn(async () => {
    device.exists = true;
  }),
}));

beforeEach(() => {
  device.exists = false;
  endFirstVisit();
});

describe("openDeviceEarly", () => {
  it("still knows a new device, until its trainer is picked", async () => {
    await openDeviceEarly();

    expect(device.exists).toBe(true);
    await expect(isFirstVisit()).resolves.toBe(true);

    endFirstVisit();
    await expect(isFirstVisit()).resolves.toBe(false);
    /* The start bar still knows the visit began on a new device. */
    expect(beganOnNewDevice()).toBe(true);
  });

  it("doesn't take a device that was here before for a new one", async () => {
    vi.resetModules();

    const fresh = await import("@/platform/local-db/open-early");

    device.exists = true;
    await expect(fresh.isFirstVisit()).resolves.toBe(false);
    expect(fresh.beganOnNewDevice()).toBe(false);
  });

  it("knows a device that was here before", async () => {
    device.exists = true;
    await openDeviceEarly();

    await expect(isFirstVisit()).resolves.toBe(false);
  });

  it("leaves a failure to the app", async () => {
    vi.mocked(openLocalDb).mockRejectedValueOnce(new Error("offline"));

    await expect(openDeviceEarly()).resolves.toBeUndefined();
  });
});

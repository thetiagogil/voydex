import { beforeEach, describe, expect, it, vi } from "vitest";

import {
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

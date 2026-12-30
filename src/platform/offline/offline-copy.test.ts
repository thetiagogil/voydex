import { beforeEach, describe, expect, it, vi } from "vitest";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/* A fresh visit each time: the module remembers whether the app opened. */
const visit = async (controller: ServiceWorker | null) => {
  const { startOfflineCopy, tellAppOpened } =
    await import("@/platform/offline/offline-copy");
  const register = vi.fn(async () => ({}) as ServiceWorkerRegistration);

  return {
    register,
    started: startOfflineCopy({ controller, register }),
    tellAppOpened,
  };
};

describe("startOfflineCopy", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("waits on a new device until the app has opened", async () => {
    const { register, started, tellAppOpened } = await visit(null);

    await settle();
    expect(register).not.toHaveBeenCalled();

    tellAppOpened();
    await started;
    expect(register).toHaveBeenCalledExactlyOnceWith("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
  });

  it("looks for a newer release at once on a device that has a copy", async () => {
    const { register, started } = await visit({} as ServiceWorker);

    await started;
    expect(register).toHaveBeenCalledOnce();
  });

  it("carries on without a copy when the browser refuses it", async () => {
    const { register, started, tellAppOpened } = await visit(null);

    register.mockRejectedValue(new Error("Refused"));
    tellAppOpened();
    await expect(started).resolves.toBeNull();
  });
});

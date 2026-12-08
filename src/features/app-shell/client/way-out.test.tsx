import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  session: null as null | { userId: string },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock("@/platform/local-db/account-session", () => ({
  useAuthSession: () => mocks.session,
}));
vi.mock("@/platform/supabase/browser-client", () => ({
  getBrowserSupabaseClient: () => ({ auth: {} }),
}));

import {
  getWayOutAction,
  useWayOut,
} from "@/features/app-shell/client/sign-out";

/* What `useWayOut` gives the menu and You, read once through a render. */
const readWayOut = () => {
  let wayOut: ReturnType<typeof useWayOut> | null = null;
  const Probe = () => {
    wayOut = useWayOut();

    return null;
  };

  renderToStaticMarkup(<Probe />);

  return wayOut!;
};

describe("getWayOutAction", () => {
  it("asks to log out when logged in, and never leaves on its own", async () => {
    const ask = vi.fn();
    const end = vi.fn();

    await getWayOutAction(true, ask, end)();

    expect(ask).toHaveBeenCalledTimes(1);
    expect(end).not.toHaveBeenCalled();
  });

  it("leaves for Log in at once without an account, asking nothing", async () => {
    const ask = vi.fn();
    const end = vi.fn();

    await getWayOutAction(false, ask, end)();

    expect(end).toHaveBeenCalledTimes(1);
    expect(ask).not.toHaveBeenCalled();
  });
});

describe("useWayOut", () => {
  beforeEach(() => {
    mocks.push.mockClear();
    vi.stubGlobal("window", { localStorage: new Map() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is Leave the app without a session, and it opens Log in", async () => {
    mocks.session = null;

    const wayOut = readWayOut();

    expect(wayOut.title).toBe("Leave the app");
    await wayOut.action();
    expect(mocks.push).toHaveBeenCalledWith("/login");
  });

  it("is Log out with a session, and it only asks", async () => {
    mocks.session = { userId: "ash" };

    const wayOut = readWayOut();

    expect(wayOut.title).toBe("Log out");
    await wayOut.action();
    expect(mocks.push).not.toHaveBeenCalled();
  });
});

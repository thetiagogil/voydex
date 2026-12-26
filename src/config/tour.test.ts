import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  endTour,
  markTourPartSeen,
  offerTour,
  parseTourNote,
  readTourNote,
  startTour,
  subscribeTour,
  tourTarget,
} from "@/config/tour";

const tour = () => parseTourNote(readTourNote());

describe("the tour's note", () => {
  beforeEach(() => {
    const store = new Map<string, string>();

    vi.stubGlobal(
      "window",
      Object.assign(new EventTarget(), {
        localStorage: {
          getItem: (key: string) => store.get(key) ?? null,
          setItem: (key: string, value: string) => store.set(key, value),
        },
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("offers once, never again after an answer", () => {
    offerTour();
    expect(tour()).toEqual({ seen: [], status: "offered" });

    endTour();
    offerTour();
    expect(tour()?.status).toBe("off");
  });

  it("keeps the parts seen, each once, and starts over", () => {
    startTour();
    markTourPartSeen("app");
    markTourPartSeen("app");
    markTourPartSeen("play");
    expect(tour()).toEqual({ seen: ["app", "play"], status: "on" });

    startTour();
    expect(tour()).toEqual({ seen: [], status: "on" });
  });

  it("stays off once skipped", () => {
    startTour();
    endTour();
    markTourPartSeen("app");
    expect(tour()).toEqual({ seen: [], status: "off" });
  });

  it("reads anything else as no tour", () => {
    expect(parseTourNote(null)).toBeNull();
    expect(parseTourNote("{")).toBeNull();
    expect(parseTourNote('{"status":"later","seen":[]}')).toBeNull();
  });

  it("tells its readers when it changes", () => {
    const onChange = vi.fn();
    const stop = subscribeTour(onChange);

    startTour();
    stop();
    endTour();

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("names one element for several steps", () => {
    expect(tourTarget("nav-collection", "collection-views")).toEqual({
      "data-tour": "nav-collection collection-views",
    });
  });
});

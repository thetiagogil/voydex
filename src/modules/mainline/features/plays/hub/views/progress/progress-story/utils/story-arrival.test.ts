import { describe, expect, it } from "vitest";

import { getStoryArrivalTarget } from "./story-arrival";

/* A 664px tall phone: the title bar covers 72px, the bottom bar 68px. */
const view = { bottom: 596, top: 72 };

describe("getStoryArrivalTarget", () => {
  it("stays put when the objective is on the first screen", () => {
    expect(
      getStoryArrivalTarget({
        before: { bottom: 378, top: 310 },
        stop: { bottom: 450, top: 382 },
        view,
      }),
    ).toBeNull();
    /* Also with nothing before it, on a blank Play. */
    expect(
      getStoryArrivalTarget({
        before: null,
        stop: { bottom: 596, top: 528 },
        view,
      }),
    ).toBeNull();
  });

  it("brings the stop before it up when the objective is further down", () => {
    expect(
      getStoryArrivalTarget({
        before: { bottom: 1268, top: 1200 },
        stop: { bottom: 1340, top: 1272 },
        view,
      }),
    ).toBe("before");
  });

  it("counts an objective cut by the bottom bar as off the screen", () => {
    expect(
      getStoryArrivalTarget({
        before: { bottom: 556, top: 488 },
        stop: { bottom: 628, top: 560 },
        view,
      }),
    ).toBe("before");
  });

  it("brings the objective itself up when nothing stands before it", () => {
    expect(
      getStoryArrivalTarget({
        before: null,
        stop: { bottom: 1340, top: 1272 },
        view,
      }),
    ).toBe("stop");
  });

  it("brings the objective itself up when the stop before it is too tall to share the screen", () => {
    expect(
      getStoryArrivalTarget({
        before: { bottom: 1268, top: 700 },
        stop: { bottom: 1340, top: 1272 },
        view,
      }),
    ).toBe("stop");
  });
});

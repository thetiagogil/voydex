import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DeviceStartState } from "@/features/system/components/device-start-state";
import type { PrepareStep } from "@/platform/local-db/prepare-device";

const figureOf = (markup: string) =>
  Number(/aria-valuenow="(\d+)"/.exec(markup)?.[1]);

const engine = (done: number): PrepareStep => ({
  progress: { done, total: 5_600_000 },
  step: "engine",
});

describe("DeviceStartState", () => {
  it("follows the database's download on a new device, megabyte by megabyte", () => {
    const markup = renderToStaticMarkup(
      <DeviceStartState isNew step={engine(2_800_000)} />,
    );

    /* Half of the download is 85% of the device's 92% share, halved. */
    expect(figureOf(markup)).toBe(39);
    expect(markup).toContain(">39%<");
    expect(markup).toContain("Downloading Voydex, 2.8 of 5.6 MB");
    expect(markup).toContain("This happens once.");
  });

  it("starts at nothing and never goes back while a new device opens", () => {
    const steps: (PrepareStep | null)[] = [
      null,
      engine(0),
      engine(1_000_000),
      engine(5_600_000),
      { step: "checking" },
      { progress: { done: 10, step: "downloading", total: 10 }, step: "base" },
      { progress: { done: 5, step: "installing", total: 10 }, step: "base" },
      { progress: { done: 10, step: "installing", total: 10 }, step: "base" },
    ];
    const figures = [
      ...steps.map((step) =>
        figureOf(renderToStaticMarkup(<DeviceStartState isNew step={step} />)),
      ),
      figureOf(
        renderToStaticMarkup(<DeviceStartState isNew pages step={null} />),
      ),
    ];

    expect(figures[0]).toBe(0);
    expect(figures.at(-1)).toBe(92);
    expect(figures).toEqual([...figures].sort((a, b) => a - b));
  });

  it("shows the bar alone on a device that only has to open", () => {
    const markup = renderToStaticMarkup(
      <DeviceStartState step={{ step: "checking" }} />,
    );

    expect(markup).toContain("Opening this device");
    expect(markup).not.toMatch(/\d+%</);
    expect(markup).not.toContain("Downloading Voydex");
  });

  it("shows its figure when a device that was here has newer game data to bring in", () => {
    const markup = renderToStaticMarkup(
      <DeviceStartState
        step={{
          progress: { done: 50, step: "downloading", total: 100 },
          step: "game-data",
        }}
      />,
    );

    expect(markup).toMatch(/>\d+%</);
    expect(markup).toContain("New game data came out.");
  });

  it("gives the device a smaller share right after Log in, where the account follows", () => {
    const withAccount = figureOf(
      renderToStaticMarkup(
        <DeviceStartState isNew withAccount step={engine(5_600_000)} />,
      ),
    );
    const alone = figureOf(
      renderToStaticMarkup(<DeviceStartState isNew step={engine(5_600_000)} />),
    );

    expect(withAccount).toBeLessThan(alone);
    expect(withAccount).toBe(46);
  });
});

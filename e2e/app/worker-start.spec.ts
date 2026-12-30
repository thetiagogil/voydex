import { expect, test } from "../support/test";

/*
 * Now and then a browser makes the device database's worker and its script
 * never runs, with no error to hear. The app used to stay on its start
 * screen for good. Here the first worker is one that says nothing.
 */
test("the app opens when the database's first worker never runs", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const RealWorker = window.Worker;
    const counts = { workers: 0 };

    Object.assign(window, { workerCounts: counts });
    window.Worker = class extends RealWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        counts.workers += 1;
        super(
          counts.workers === 1
            ? URL.createObjectURL(new Blob([""], { type: "text/javascript" }))
            : url,
          options,
        );
      }
    };
  });

  await page.goto("/app/plays");
  await expect(
    page.getByRole("heading", { level: 1, name: "Plays" }),
  ).toBeVisible({ timeout: 45_000 });
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { workerCounts: { workers: number } })
          .workerCounts.workers,
    ),
  ).toBe(2);
});

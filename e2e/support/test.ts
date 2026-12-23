import { test as base, type Page } from "@playwright/test";

export * from "@playwright/test";

/*
 * Every trainer picks a name and an icon before the app opens (the trainer
 * step). Most tests aren't about it, so whenever it shows, Continue takes
 * what it offers (Ash and a random starter) and the test goes on. A
 * test about the step itself turns this off with
 * `test.use({ trainerStep: "stop" })`.
 */
export const passTrainerStep = (page: Page) =>
  page.addLocatorHandler(
    page.getByRole("form", { name: "Your trainer" }),
    async (form) => {
      await form.getByRole("button", { name: "Continue" }).click();
    },
  );

/*
 * The trainer step ends by offering the tour. Only the tour's own test
 * takes it (`test.use({ tourOffer: "stop" })`): everywhere else the browser
 * has already answered, so it is never asked. The note is the one
 * `src/config/tour.ts` keeps.
 */
export const passTourOffer = (page: Page) =>
  page.addInitScript(() => {
    try {
      if (!window.localStorage.getItem("voydex-tour")) {
        window.localStorage.setItem(
          "voydex-tour",
          JSON.stringify({ seen: [], status: "off" }),
        );
      }
    } catch {
      /* A blank page has no storage. */
    }
  });

export const test = base.extend<{
  tourOffer: "pass" | "stop";
  trainerStep: "pass" | "stop";
}>({
  tourOffer: ["pass", { option: true }],
  trainerStep: ["pass", { option: true }],
  page: async ({ page, tourOffer, trainerStep }, provide) => {
    if (trainerStep === "pass") await passTrainerStep(page);
    if (tourOffer === "pass") await passTourOffer(page);

    await provide(page);
  },
});

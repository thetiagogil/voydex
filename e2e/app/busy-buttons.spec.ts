import { expect, test } from "../support/test";

/*
 * A busy button still says what is happening, so its words stay readable:
 * 4.5 to 1 on every look, measured on the gallery, which only `next dev`
 * draws. See the Design System, Loading.
 */
test("a busy button's words reach 4.5:1 on every look", async ({
  page,
  request,
}) => {
  /* The built app answers the gallery's address too, with Not found. */
  const built = await request.get("/sw.js");
  test.skip(built.ok(), "Only the dev server draws the gallery.");

  await page.goto("/gallery?piece=main-button");

  const busy = page.locator('[data-slot="button"][aria-busy="true"]');
  const spinners = busy.locator('[data-slot="spinner"]');
  const low: { look: string; contrast: number }[] = [];

  /* The piece shows one look at a time, picked in its "Look" switch. */
  for (const name of [
    "pending",
    "pending, the other looks",
    "pending, inverse",
    "pending, bar",
  ]) {
    await page
      .getByRole("group", { name: "Look" })
      .getByRole("button", { name, exact: true })
      .click();
    await expect(busy.first()).toBeVisible();
    await expect(spinners).toHaveCount(await busy.count());

    const readings = await busy.evaluateAll((buttons) => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true })!;

      /* The colours painted over one another, as the screen mixes them. */
      const paint = (colours: string[]) => {
        context.clearRect(0, 0, 1, 1);
        for (const colour of ["#fff", ...colours]) {
          context.fillStyle = colour;
          context.fillRect(0, 0, 1, 1);
        }

        return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      };

      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((value) => {
          const share = value / 255;
          return share <= 0.04045
            ? share / 12.92
            : ((share + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };

      return buttons.map((button) => {
        const under: string[] = [];
        for (let node = button.parentElement; node; node = node.parentElement) {
          under.unshift(getComputedStyle(node).backgroundColor);
        }

        const style = getComputedStyle(button);
        const opacity = Number(style.opacity);
        const backdrop = paint(under);
        /* A faded button is mixed with what it sits on, words and fill both. */
        const faded = (colours: string[]) =>
          paint(colours).map(
            (value, index) =>
              value * opacity + backdrop[index]! * (1 - opacity),
          );
        const fill = faded([...under, style.backgroundColor]);
        const words = faded([...under, style.backgroundColor, style.color]);
        const [light, dark] = [luminance(fill), luminance(words)].sort(
          (a, b) => b - a,
        );

        return {
          look: `${button.getAttribute("data-variant")} ${button.textContent}`,
          contrast: Math.round(((light! + 0.05) / (dark! + 0.05)) * 100) / 100,
        };
      });
    });

    low.push(...readings.filter(({ contrast }) => contrast < 4.5));
  }

  expect(low).toEqual([]);
});

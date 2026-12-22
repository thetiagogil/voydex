import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  PhoneBarTools,
  PhoneBarToolSlot,
  PhoneBarToolsProvider,
} from "./phone-title-bar";

describe("PhoneBarTools", () => {
  it("draws nothing where no bar takes it (a computer, a page outside the frame)", () => {
    expect(
      renderToStaticMarkup(
        <PhoneBarTools>
          <button type="button">New Play</button>
        </PhoneBarTools>,
      ),
    ).toBe("");
  });

  /* The portal itself needs a browser: `outside-a-play-phone.spec.ts`. */
  it("keeps the tool out of the page while the bar's place isn't there yet", () => {
    const markup = renderToStaticMarkup(
      <PhoneBarToolsProvider>
        <header>
          <PhoneBarToolSlot />
        </header>
        <main>
          <PhoneBarTools>
            <button type="button">New Play</button>
          </PhoneBarTools>
        </main>
      </PhoneBarToolsProvider>,
    );

    /* The bar draws its place, and the page draws nothing of the tool. */
    expect(markup).toContain("<header><div");
    expect(markup).toContain("<main></main>");
  });
});

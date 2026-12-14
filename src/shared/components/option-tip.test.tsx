import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { OptionTip } from "./option-tip";
import { TipNamed } from "./tip-parts";

describe("OptionTip", () => {
  it("makes the whole row the tip's trigger, with no mark on the name", () => {
    const markup = renderToStaticMarkup(
      <OptionTip
        card={<TipNamed name="Blaze">Powers up Fire-type moves.</TipNamed>}
        row={<li data-row />}
      >
        <span>Blaze</span>
      </OptionTip>,
    );

    expect(markup).toMatch(/^<li [^>]*data-row/);
    expect(markup).toMatch(/^<li [^>]*data-slot="tooltip-trigger"/);
    expect(markup).toContain("<span>Blaze</span>");
    expect(markup).not.toContain("tip-words");
    /* The card waits for the hover. */
    expect(markup).not.toContain("Powers up");
  });

  it("ends the row with the faint info icon a touch screen opens it from", () => {
    const markup = renderToStaticMarkup(
      <OptionTip card="What it does." row={<li />}>
        <span>Blaze</span>
      </OptionTip>,
    );

    expect(markup).toMatch(
      /<span>Blaze<\/span><span [^>]* md:pointer-fine:hidden[^>]*>.*<\/li>$/,
    );
  });

  it("draws a row with nothing to say as it is", () => {
    expect(
      renderToStaticMarkup(
        <OptionTip row={<li data-row />}>
          <span>Not recorded</span>
        </OptionTip>,
      ),
    ).toBe('<li data-row="true"><span>Not recorded</span></li>');
  });
});

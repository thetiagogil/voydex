import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PartnerFigure, PickLabel } from "./partner-figure";

describe("PickLabel", () => {
  it("is a pill with the outline of every quiet control, never a white band", () => {
    const markup = renderToStaticMarkup(<PickLabel name="Cyndaquil" />);

    expect(markup).toContain("border-[1.5px]");
    expect(markup).toContain("border-lip");
    expect(markup).toContain("bg-surface");
    expect(markup).not.toContain("bubble");
    expect(markup).not.toContain("<svg");
  });

  it("takes the blue fill and a check when picked, at the same size", () => {
    const picked = renderToStaticMarkup(
      <PickLabel name="Cyndaquil" selected />,
    );

    expect(picked).toContain("bg-calm");
    expect(picked).toContain("<svg");
    /* The outline stays, see-through, so picking never changes its size. */
    expect(picked).toContain("border-[1.5px]");
    expect(picked).toContain("border-transparent");
  });
});

describe("PartnerFigure", () => {
  it("is a button that says whether it is picked when it can be picked", () => {
    const markup = renderToStaticMarkup(
      <PartnerFigure
        name="Totodile"
        imageUrl={null}
        typeSlugs={["water"]}
        label="Totodile is my partner"
        selected
        onClick={() => undefined}
      />,
    );

    expect(markup).toMatch(/^<button/);
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain('aria-label="Totodile is my partner"');
  });

  it("says it is not picked while another one is", () => {
    const markup = renderToStaticMarkup(
      <PartnerFigure
        name="Totodile"
        imageUrl={null}
        typeSlugs={["water"]}
        onClick={() => undefined}
      />,
    );

    expect(markup).toContain('aria-pressed="false"');
    expect(markup).not.toContain("bg-calm");
  });

  it("only stands there without a way to pick it", () => {
    const markup = renderToStaticMarkup(
      <PartnerFigure
        name="Totodile"
        imageUrl={null}
        typeSlugs={["water"]}
        selected
      />,
    );

    expect(markup).toMatch(/^<span/);
    expect(markup).not.toContain("aria-pressed");
  });

  it("opens its tip, picked or standing there", () => {
    const button = renderToStaticMarkup(
      <PartnerFigure
        name="Totodile"
        imageUrl={null}
        typeSlugs={["water"]}
        onClick={() => undefined}
      />,
    );
    const standing = renderToStaticMarkup(
      <PartnerFigure name="Totodile" imageUrl={null} typeSlugs={["water"]} />,
    );

    expect(button).toMatch(/^<button[^>]*data-slot="tooltip-trigger"/);
    expect(standing).toMatch(/^<span[^>]*data-slot="tooltip-trigger"/);
  });
});

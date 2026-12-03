import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  CornerBubble,
  PlayStateMark,
  ShinyMark,
  SlotMark,
  WarningMark,
} from "./corner-bubble";

describe("CornerBubble", () => {
  it("sits above a focused sibling, which lifts to z-20", () => {
    const html = renderToStaticMarkup(
      <CornerBubble corner="inside-top-right">
        <SlotMark>3</SlotMark>
      </CornerBubble>,
    );

    expect(html).toContain("z-20");
    expect(html).toContain('data-corner="inside-top-right"');
  });
});

describe("corner marks", () => {
  it("draw a mark inside a card's panel as the bare icon, and a slot's number in the white band", () => {
    for (const html of [
      renderToStaticMarkup(<WarningMark label="Breaks a rule" />),
      renderToStaticMarkup(<ShinyMark />),
      renderToStaticMarkup(<PlayStateMark state="caught" />),
    ]) {
      expect(html).toContain("size-3.5");
      expect(html).not.toContain("bubble");
      expect(html).not.toContain("bg-");
    }

    const slot = renderToStaticMarkup(<SlotMark>1</SlotMark>);

    expect(slot).toContain("bubble");
    expect(slot).toContain("size-6");
  });

  it("read their words without showing them", () => {
    expect(
      renderToStaticMarkup(<WarningMark label="Breaks a rule" />),
    ).toContain(", Breaks a rule");
    expect(renderToStaticMarkup(<ShinyMark />)).toContain(", Shiny");
    expect(renderToStaticMarkup(<SlotMark>2</SlotMark>)).toContain(
      'aria-hidden="true"',
    );
  });
});

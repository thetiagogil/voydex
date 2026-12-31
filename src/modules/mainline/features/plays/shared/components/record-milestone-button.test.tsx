import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { RecordMilestoneButton } from "./record-milestone-button";

describe("RecordMilestoneButton", () => {
  it("shows its label alone where it has no short word", () => {
    const markup = renderToStaticMarkup(
      <RecordMilestoneButton label="Record Boulder Badge" />,
    );

    expect(markup).toContain("Record Boulder Badge");
    expect(markup).not.toContain("sr-only");
  });

  it("shows the short word on a phone and keeps the label as its name", () => {
    const markup = renderToStaticMarkup(
      <RecordMilestoneButton
        label="Record Boulder Badge"
        phoneLabel="Record"
      />,
    );

    /* The short word shows below 768px only, and a screen reader skips it. */
    expect(markup).toContain(
      '<span aria-hidden="true" class="md:hidden">Record</span>',
    );
    /* The label is read at every width and shown from 768px. */
    expect(markup).toContain(
      '<span class="max-md:sr-only">Record Boulder Badge</span>',
    );
  });

  it("does the same as a link", () => {
    const markup = renderToStaticMarkup(
      <RecordMilestoneButton
        href="/app/plays/play/progress/story?id=1&record=2"
        label="Record Choose Starter"
        phoneLabel="Record"
      />,
    );

    expect(markup).toContain("<a ");
    expect(markup).toContain(
      '<span class="max-md:sr-only">Record Choose Starter</span>',
    );
  });

  it("is the check alone on a row, named for a screen reader", () => {
    const markup = renderToStaticMarkup(
      <RecordMilestoneButton iconOnly label="Record Boulder Badge" />,
    );

    expect(markup).toContain('data-size="icon"');
    expect(markup).toContain('aria-label="Record Boulder Badge"');
    expect(markup).not.toMatch(/>[^<]*Record/);
  });

  it("is the red button, and a quiet one where it is not your next step", () => {
    expect(
      renderToStaticMarkup(<RecordMilestoneButton label="Record" />),
    ).toContain('data-variant="default"');
    expect(
      renderToStaticMarkup(<RecordMilestoneButton label="Record" quiet />),
    ).toContain('data-variant="secondary"');
  });
});

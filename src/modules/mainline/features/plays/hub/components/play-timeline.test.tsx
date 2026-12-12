import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  PlayTimeline,
  PlayTimelineMoment,
  PlayTimelineMonth,
  PlayTimelineStart,
} from "./play-timeline";

describe("PlayTimeline", () => {
  it("draws where the Play began as the line's origin", () => {
    const markup = renderToStaticMarkup(
      <PlayTimeline label="Moments">
        <PlayTimelineStart startedOn="2025-02-12" />
      </PlayTimeline>,
    );

    expect(markup).toContain('aria-label="Moments"');
    expect(markup).toContain(">Started<");
    expect(markup).toContain("Feb 12, 2025");
  });

  it("says just Started when the day is unknown", () => {
    expect(
      renderToStaticMarkup(<PlayTimelineStart startedOn={null} />),
    ).not.toMatch(/\d{4}/);
  });

  it("marks a month with its name and how many moments it holds", () => {
    const markup = renderToStaticMarkup(
      <PlayTimelineMonth count={1} label="July 2026" titleId="m-2026-07" />,
    );

    expect(markup).toContain('id="m-2026-07"');
    expect(markup).toContain("1 moment");
  });

  it("draws one dashed line, from the first stop's mark to the last's", () => {
    const markup = renderToStaticMarkup(
      <PlayTimeline label="Moments">
        <PlayTimelineMonth count={1} label="July 2026" titleId="m-2026-07">
          <PlayTimelineMoment id="moment-1">x</PlayTimelineMoment>
        </PlayTimelineMonth>
      </PlayTimeline>,
    );

    expect(markup).toContain('id="moment-1"');
    expect(markup).toContain("before:timeline-line");
    /* Half a stop's 28px head: the line starts and ends at a mark's centre. */
    expect(markup).toContain("before:inset-y-3.5");
    expect(markup).toContain("min-h-7");
    /* From 1024px each stop draws its own piece, broken at its name. */
    expect(markup).toContain("lg:before:hidden");
    expect(markup).toContain("lg:after:timeline-line");
  });

  it("lists a month's moments under it, two across from 1024px", () => {
    const markup = renderToStaticMarkup(
      <PlayTimelineMonth count={2} label="July 2026" titleId="m-2026-07">
        <PlayTimelineMoment>a</PlayTimelineMoment>
        <PlayTimelineMoment>b</PlayTimelineMoment>
      </PlayTimelineMonth>,
    );

    expect(markup).toContain('aria-labelledby="m-2026-07"');
    expect(markup).toContain("lg:grid-cols-2");
    /* Never three: each card needs the width for a line of its text. */
    expect(markup).not.toContain("grid-cols-3");
    /* The cards step down the line: left, then right half a card lower. */
    expect(markup).toContain("lg:odd:col-start-1");
    expect(markup).toContain("lg:even:col-start-2");
    expect(markup).toContain("lg:nth-2:row-start-2");
    /* There a month's name is centred on a row of its own. */
    expect(markup).toContain("lg:flex-col");
    expect(
      renderToStaticMarkup(
        <PlayTimelineMonth count={0} label="July 2026" titleId="m-2026-07" />,
      ),
    ).not.toContain("aria-labelledby");
  });

  it("sets a month's year beside its name", () => {
    expect(
      renderToStaticMarkup(
        <PlayTimelineMonth
          count={9}
          label="February 2025"
          titleId="m-2025-02"
        />,
      ),
    ).toContain(">February 2025<");
  });
});

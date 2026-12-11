import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

import { RecentHistorySection } from "./recent-history-section";

const event = (id: number) =>
  ({
    event_id: `event-${id}`,
    event_type_name: "Note",
    event_type_slug: "journal_note",
    happened_at: "2026-07-20T03:00:00Z",
    title: `Note ${id}`,
  }) as MainlinePlayTimelineEvent;

const render = (count: number) =>
  renderToStaticMarkup(
    <RecentHistorySection
      context={{}}
      events={Array.from({ length: count }, (_, index) => event(index + 1))}
      historyHref="/history"
    />,
  );

describe("RecentHistorySection", () => {
  it("draws the newest moments as cards with no line, three at most", () => {
    const markup = render(5);

    expect(markup).toContain("Note 3");
    expect(markup).not.toContain("Note 4");
    expect(markup).not.toContain("timeline-line");
  });

  it("says where moments will show while there are none", () => {
    expect(render(0)).toContain("What happens in this Play shows up here.");
    expect(render(1)).not.toContain("What happens in this Play");
  });
});

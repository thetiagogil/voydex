import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ListWithPanel } from "./list-with-panel";

const panelClass = (html: string) =>
  html.match(/data-slot="list-with-panel-panel"[^>]*class="([^"]+)"/)?.[1] ??
  "";

describe("ListWithPanel", () => {
  it("starts the panel under the list's title, level with the list", () => {
    const html = renderToStaticMarkup(
      <ListWithPanel
        head={<h3>Active team</h3>}
        list={<ul />}
        listWidth="half"
        panel={<p>Squirtle</p>}
      />,
    );

    /* The title has a row of its own over the list's column only. */
    expect(html).toMatch(
      /data-slot="list-with-panel-head"[^>]*class="[^"]*lg:col-start-1[^"]*"><h3>Active team<\/h3>/,
    );
    expect(panelClass(html)).toContain("lg:row-start-2");
    expect(panelClass(html)).toContain("lg:col-start-2");
    expect(panelClass(html)).toContain("sticky-panel");
  });

  it("starts the panel on the first row when the list has no title", () => {
    const html = renderToStaticMarkup(
      <ListWithPanel
        list={<ol />}
        listWidth="route"
        panel={<p>Boulder Badge</p>}
      />,
    );

    expect(html).not.toContain('data-slot="list-with-panel-head"');
    expect(panelClass(html)).toContain("lg:row-start-1");
  });
});

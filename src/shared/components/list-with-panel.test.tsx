import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ListWithPanel } from "./list-with-panel";

/* The panel's opening tag: its classes, in any order of attributes. */
const panelClass = (html: string) =>
  html.match(/<div[^>]*data-slot="list-with-panel-panel"[^>]*>/)?.[0] ?? "";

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
    const head = html.match(
      /<div[^>]*data-slot="list-with-panel-head"[^>]*>([\s\S]*?)<\/div>/,
    );
    expect(head?.[0]).toContain("lg:col-start-1");
    expect(head?.[1]).toBe("<h3>Active team</h3>");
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

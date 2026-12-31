import type { ReactNode } from "react";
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

  it("stands a part over the list, which keeps its room out of sight and out of reach", () => {
    const html = renderToStaticMarkup(
      <ListWithPanel
        list={<ol />}
        listWidth="mapPanel"
        over={<p>Boulder Badge</p>}
        panel={<p>Kanto</p>}
      />,
    );
    const list =
      html.match(/<div[^>]*data-slot="list-with-panel-list"[^>]*>/)?.[0] ?? "";
    const over =
      html.match(/<div[^>]*data-slot="list-with-panel-over"[^>]*>/)?.[0] ?? "";

    expect(list).toContain("inert");
    expect(list).toContain("invisible");
    /* In the list's own cell, stuck to the screen as the panel is. */
    expect(over).toContain("lg:col-start-1");
    expect(over).toContain("lg:row-start-1");
    expect(over).toContain("sticky-panel");
  });

  it("leaves the list in reach with nothing over it", () => {
    const html = renderToStaticMarkup(
      <ListWithPanel list={<ol />} listWidth="mapPanel" panel={<p>Kanto</p>} />,
    );

    expect(html).not.toContain('data-slot="list-with-panel-over"');
    expect(html).not.toContain("inert");
    expect(html).not.toContain("invisible");
  });

  it("slides only a list that swaps with what it opens", () => {
    const draw = (over?: ReactNode) =>
      renderToStaticMarkup(
        <ListWithPanel
          list={<ol />}
          listWidth="mapPanel"
          over={over}
          panel={<p>Kanto</p>}
        />,
      ).match(/<div[^>]*data-slot="list-with-panel-list"[^>]*>/)?.[0] ?? "";

    expect(draw()).not.toContain("card-swap");
    expect(draw(null)).toContain("card-swap");
    expect(draw(<p>Boulder Badge</p>)).toContain("card-swapped-out");
  });
});

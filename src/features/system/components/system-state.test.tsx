import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SystemState } from "./system-state";

const render = (band: boolean) =>
  renderToStaticMarkup(
    <SystemState
      band={band}
      title="This page wandered off"
      description="The link might be old."
      actions={<button type="button">Try again</button>}
    />,
  );

describe("SystemState", () => {
  it("opens on the page band under a bar, as every page does", () => {
    const markup = render(true);

    expect(markup).toContain("page-band");
    expect(markup.indexOf("page-band")).toBeLessThan(
      markup.indexOf("This page wandered off"),
    );
  });

  it("stands on the wall when it is alone, with no bar over it", () => {
    expect(render(false)).not.toContain("page-band");
  });
});

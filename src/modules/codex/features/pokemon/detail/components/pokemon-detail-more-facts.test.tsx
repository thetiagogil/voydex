import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonDetailMoreFacts } from "./pokemon-detail-more-facts";

describe("PokemonDetailMoreFacts", () => {
  const markup = renderToStaticMarkup(
    <PokemonDetailMoreFacts>
      <section id="base-stats">Base stats</section>
    </PokemonDetailMoreFacts>,
  );

  it("starts folded behind one button that names what is inside", () => {
    expect(markup).toMatch(
      /<button[^>]*aria-expanded="false"[^>]*aria-controls="more-facts-panel"[^>]*>Stats, training and breeding/,
    );
    /* Folded, the keyboard and screen readers skip what is inside. */
    expect(markup).toMatch(/id="more-facts-panel" inert=""/);
  });

  it("keeps its sections on the page, marked as folded, so a link to one can open it", () => {
    expect(markup).toContain('<section id="more-facts"');
    expect(markup).toMatch(
      /data-section-fold="true"[^>]*><section id="base-stats"/,
    );
  });
});

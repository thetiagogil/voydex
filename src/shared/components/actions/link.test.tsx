import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getTabChange, Link } from "@/shared/components/actions/link";

const nextLink = vi.hoisted(() => vi.fn());

vi.mock("next/link", () => ({
  default: (props: { children: React.ReactNode }) => {
    nextLink(props);
    return <a>{props.children}</a>;
  },
}));

describe("Link", () => {
  /*
   * Pages are plain files: Next.js's own prefetch reads them whole. A full
   * prefetch asks for a server render, which a file host answers with the
   * page's HTML, and the click then goes nowhere.
   */
  it("prefetches the page's files, never a server render", () => {
    renderToStaticMarkup(<Link href="/app/codex/pokemon">Pokémon</Link>);
    expect(nextLink).toHaveBeenLastCalledWith(
      expect.objectContaining({
        href: "/app/codex/pokemon",
        prefetch: undefined,
      }),
    );

    renderToStaticMarkup(
      <Link href="/app/codex/pokemon" prefetch>
        Pokémon
      </Link>,
    );
    expect(nextLink).toHaveBeenLastCalledWith(
      expect.objectContaining({ prefetch: undefined }),
    );
  });

  it("keeps a link that asks for no prefetch", () => {
    renderToStaticMarkup(
      <Link href="/app/codex/pokemon" prefetch={false}>
        Pokémon
      </Link>,
    );

    expect(nextLink).toHaveBeenLastCalledWith(
      expect.objectContaining({ prefetch: false }),
    );
  });
});

describe("getTabChange", () => {
  it("slides toward the tab picked", () => {
    expect(getTabChange(0, 2)).toEqual(["page", "tab-forward"]);
    expect(getTabChange(2, 0)).toEqual(["page", "tab-back"]);
  });

  it("is a plain page change with no current tab, or the same one", () => {
    expect(getTabChange(-1, 1)).toEqual(["page"]);
    expect(getTabChange(1, 1)).toEqual(["page"]);
  });
});

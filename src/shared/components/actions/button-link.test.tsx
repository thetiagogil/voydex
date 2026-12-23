import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ButtonLink } from "@/shared/components/actions/button-link";
import { buttonVariants } from "@/shared/components/ui/button";

vi.mock("next/link", () => ({
  default: ({
    children,
    transitionTypes,
    ...props
  }: React.ComponentProps<"a"> & { transitionTypes?: string[] }) => (
    <a {...props} data-page-change={transitionTypes?.join(" ")}>
      {children}
    </a>
  ),
}));

describe("ButtonLink", () => {
  it("is a link with a button's look, marked for the size check", () => {
    const html = renderToStaticMarkup(
      <ButtonLink href="/app/plans" variant="quiet" className="mt-2">
        Archived
      </ButtonLink>,
    );

    expect(html).toMatch(/^<a href="\/app\/plans"/);
    expect(html).toContain('data-control="button"');
    expect(html).toContain('data-size="default"');
    expect(html).toContain('data-variant="quiet"');
    expect(html).toContain(
      buttonVariants({ className: "mt-2", variant: "quiet" }).split(" ")[0],
    );
    expect(html).not.toContain("role=");
  });

  it("jumps to a place on the page without a page change", () => {
    const html = renderToStaticMarkup(
      <ButtonLink href="#your-plays">Your Plays</ButtonLink>,
    );

    expect(html).toMatch(/^<a href="#your-plays"/);
    expect(html).not.toContain("data-page-change");
  });
});

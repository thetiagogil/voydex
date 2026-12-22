import NextLink from "next/link";
import type { ComponentProps } from "react";

type LinkProps = ComponentProps<typeof NextLink>;

/*
 * The app's link. Every page is a plain file drawn ahead of time, so
 * Next.js's own prefetch already fetches each link on screen whole (its
 * small per-part files) before the click, and the click opens it at once.
 * A full prefetch (`prefetch`) would ask a server to draw the page, and
 * there is none: it would download the page's HTML instead and the click
 * would go nowhere, so this link never asks for one.
 * Its page change is marked a "page" change, so the page fades over even
 * where there is no band to carry (`AppShell`).
 */
export const Link = ({ prefetch, transitionTypes, ...props }: LinkProps) => (
  <NextLink
    prefetch={prefetch === false ? false : undefined}
    transitionTypes={transitionTypes ?? pageChange}
    {...props}
  />
);

/* The transition type every link's page change carries. */
export const pageChange = ["page"];

/*
 * The types a tab's page change carries, from the places of the current tab
 * and the picked one in their row: the band stays still and what is under it
 * slides the way the pick lies (`app-base.css`). With no current tab, or the
 * same one, it is a plain page change.
 */
export const getTabChange = (current: number, picked: number) =>
  current < 0 || picked < 0 || current === picked
    ? pageChange
    : [...pageChange, picked > current ? "tab-forward" : "tab-back"];

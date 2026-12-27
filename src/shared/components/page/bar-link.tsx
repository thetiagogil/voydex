import type { ComponentProps } from "react";

import { Link } from "@/shared/components/actions/link";
import { NavigationMenuTrigger } from "@/shared/components/ui/navigation-menu";
import { cn } from "@/shared/utils/cn";

/*
 * One link in the red top bar (a section, the Codex menu's trigger): quiet
 * words on the red, the current one a
 * plain white pill in the selected ink. It is the same size and weight as a
 * hovered link, so it never grows or nudges its neighbours, and it swaps at
 * once, never fades. Its row keeps a `gap-2` so a hovered link never touches
 * the next one.
 */
const barLinkClassName = (current: boolean) =>
  cn(
    "text-15 font-bold hover:text-(--bar-ink) inline-flex h-9 shrink-0 items-center rounded-full px-3 whitespace-nowrap md:max-lg:px-2.5 text-(--bar-ink-2) hover:bg-(--bar-hover)",
    current &&
      "bg-(--bar-current) text-(--bar-current-ink) hover:bg-(--bar-current) hover:text-(--bar-current-ink)",
  );

/* A section of the app (`/app/plays`). A page's own tabs are `PageTabs`. */
export const BarLink = ({
  current,
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "aria-current" | "className" | "href"> & {
  current: boolean;
  href: string;
}) => (
  <Link
    href={href}
    aria-current={current ? "page" : undefined}
    className={barLinkClassName(current)}
    {...props}
  />
);

/* A bar's section that opens a menu (Collection, Codex): a bar link with a chevron. */
export const BarMenuTrigger = ({
  current,
  ...props
}: Omit<ComponentProps<typeof NavigationMenuTrigger>, "className"> & {
  current: boolean;
}) => (
  <NavigationMenuTrigger
    className={cn(
      barLinkClassName(current),
      !current && "data-open:bg-(--bar-hover) data-popup-open:bg-(--bar-hover)",
    )}
    {...props}
  />
);

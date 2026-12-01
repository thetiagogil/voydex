"use client";

import type { ReactNode } from "react";

import { Link } from "@/shared/components/link";
import { cn } from "@/shared/utils/cn";

/*
 * One tab of the phone's bottom bar: its icon over its name, the current
 * one's icon in a small soft pill and its name in the pill's ink, so the
 * bar stays light. It moves at once, never fades. A tab that opens a menu
 * (the Codex) takes the same classes on its button.
 */
export const getBottomTabClassName = (isCurrent: boolean) =>
  cn(
    "copy-mark text-ink-2 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5",
    isCurrent && "text-select-ink *:data-[slot=bottom-tab-icon]:bg-select-soft",
  );

/* Where a tab's icon sits (and its pill), so every tab's name lines up. */
export const BottomTabIcon = ({ children }: { children: ReactNode }) => (
  <span
    data-slot="bottom-tab-icon"
    className="grid h-7 w-14 place-items-center rounded-full"
  >
    {children}
  </span>
);

export const BottomTab = ({
  detail,
  href,
  icon,
  isCurrent,
  label,
  onClick,
}: {
  /* What the tab carries besides its name, read after it (the offline status). */
  detail?: string;
  href: string;
  icon: ReactNode;
  isCurrent: boolean;
  label: string;
  onClick?: () => void;
}) => (
  <Link
    href={href}
    onClick={onClick}
    aria-current={isCurrent ? "page" : undefined}
    className={getBottomTabClassName(isCurrent)}
  >
    <BottomTabIcon>{icon}</BottomTabIcon>
    {label}
    {detail ? <span className="sr-only">{detail}</span> : null}
  </Link>
);

/*
 * Phones (below 768px): the bar on the bottom edge, under the thumb, 56px
 * tall over the home strip, each tab still a 44px tap. Outside
 * a Play it holds the app's four tabs, inside a Play that Play's own, with
 * the red + in the middle. Never both: a page shows one bottom bar.
 */
export const BottomTabBar = ({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) => (
  <nav
    aria-label={label}
    data-tab-bar
    className="border-line bg-surface fixed inset-x-0 bottom-0 z-30 grid auto-cols-[minmax(0,5.5rem)] grid-flow-col items-center justify-center gap-0.5 border-t px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] md:hidden"
  >
    {children}
  </nav>
);

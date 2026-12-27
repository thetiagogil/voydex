"use client";

import type { ComponentProps, ReactNode } from "react";

import { Link } from "@/shared/components/actions/link";
import { cn } from "@/shared/utils/cn";

/*
 * One tab of the phone's bottom bar: its icon alone, the current one in a
 * soft pill. Its name is still there for a screen reader (`BottomTabLabel`).
 * It moves at once, never fades. A tab that opens a menu (the Codex) is a
 * `BottomTabButton`.
 */
const bottomTabClassName = (isCurrent: boolean) =>
  cn(
    "text-ink-2 grid min-h-12 w-16 place-items-center justify-self-center rounded-full",
    isCurrent && "bg-select-soft text-select-ink",
  );

/* A tab that opens a menu instead of a page (the Codex). */
export const BottomTabButton = ({
  current,
  ...props
}: Omit<ComponentProps<"button">, "aria-current" | "className" | "type"> & {
  current: boolean;
}) => (
  <button
    type="button"
    aria-current={current ? "page" : undefined}
    className={bottomTabClassName(current)}
    {...props}
  />
);

/* Where a tab's icon sits. */
export const BottomTabIcon = ({ children }: { children: ReactNode }) => (
  <span className="grid size-7 place-items-center">{children}</span>
);

/* A tab's name: the bar shows icons only, so it is for screen readers. */
export const BottomTabLabel = ({ children }: { children: ReactNode }) => (
  <span className="sr-only">{children}</span>
);

export const BottomTab = ({
  detail,
  href,
  icon,
  isCurrent,
  label,
  onClick,
  transitionTypes,
  ...props
}: {
  /* The name the tour points at it by. */
  "data-tour"?: string;
  /* What the tab carries besides its name, read after it (the offline status). */
  detail?: string;
  href: string;
  icon: ReactNode;
  isCurrent: boolean;
  label: string;
  onClick?: () => void;
  /* Which way its page slides in (`getTabChange`); without it, it fades. */
  transitionTypes?: string[];
}) => (
  <Link
    href={href}
    onClick={onClick}
    transitionTypes={transitionTypes}
    aria-current={isCurrent ? "page" : undefined}
    className={bottomTabClassName(isCurrent)}
    {...props}
  >
    <BottomTabIcon>{icon}</BottomTabIcon>
    <BottomTabLabel>
      {label}
      {detail}
    </BottomTabLabel>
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

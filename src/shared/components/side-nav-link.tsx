import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * One place in a list down a page's side, such as Play settings' sections:
 * quiet words on the wall, the one you are at in the selected tint, the
 * one under the pointer a white chip (`pale-ground`).
 */
export const SideNavLink = ({
  current,
  ...props
}: Omit<ComponentProps<"a">, "aria-current" | "className"> & {
  current: boolean;
}) => (
  <a
    aria-current={current ? "location" : undefined}
    className={cn(
      "copy-strong focus-ring-inset flex min-h-10 items-center rounded-lg px-3.5 py-2.5 transition-colors",
      current
        ? "bg-select-soft text-select-ink"
        : "pale-ground text-ink-2 hover:bg-hover hover:text-ink hover:shadow-(--hover-ring)",
    )}
    {...props}
  />
);

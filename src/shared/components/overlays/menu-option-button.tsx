import type { ComponentProps } from "react";

import { menuOptionShapeClassName } from "@/shared/components/ui/menu-surface";
import { cn } from "@/shared/utils/cn";

/*
 * A menu's row as a button, for a list of options drawn in a sheet rather
 * than a menu (a Codex picker on a phone): the same row as every picker's
 * option, the one you are on (`current`) in the selected tint.
 */
export const MenuOptionButton = ({
  current = false,
  ...props
}: Omit<ComponentProps<"button">, "aria-current" | "className" | "type"> & {
  current?: boolean;
}) => (
  <button
    type="button"
    aria-current={current ? "page" : undefined}
    className={cn(
      menuOptionShapeClassName,
      "focus-ring w-full pr-3 text-left transition-colors",
      current ? "bg-select-soft text-select-ink" : "text-ink hover:bg-hover",
    )}
    {...props}
  />
);

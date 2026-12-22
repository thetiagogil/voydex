import type { ComponentProps, ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

type ChoiceChipProps = Omit<
  ComponentProps<"button">,
  "aria-pressed" | "children" | "type"
> & {
  children: ReactNode;
  /* Picked: the selected tint, with a check. */
  pressed?: boolean;
  /* `lg` (48px) beside a form's fields; a filter bar's chip stays 36px. */
  size?: "lg" | "md";
  /* `add` is the dashed chip that adds one more choice to the set. */
  variant?: "add" | "choice";
};

/*
 * One choice in a set you can pick several of (expansions, challenge rules,
 * a Plan slot's role, a toolbar's one on/off filter): a 36px pill on its
 * own or in a filter bar (its tap reaching 44px on phones), 48px (`lg`) beside a form's fields, white with a thin outline. Picked, it
 * takes the selected tint and a check, so the state never rests on colour
 * alone; its weight never changes, so picking one doesn't shift the row.
 * `add` opens a way to add another.
 */
export const ChoiceChip = ({
  children,
  className,
  pressed = false,
  size = "md",
  variant = "choice",
  ...props
}: ChoiceChipProps) => (
  <button
    type="button"
    data-slot="choice-chip"
    data-control="choice-chip"
    data-variant={variant}
    data-size={size}
    aria-pressed={variant === "choice" ? pressed : undefined}
    className={cn(
      "text-13 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-transparent px-4 font-bold whitespace-nowrap transition-colors",
      size === "lg"
        ? "min-h-12"
        : "relative min-h-9 max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5 max-md:after:content-['']",
      "focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      variant === "add"
        ? "empty-slot text-ink-2 hover:bg-hover hover:text-ink"
        : pressed
          ? "bg-select-soft text-select-ink"
          : "border-lip bg-surface text-ink-2 hover:bg-hover hover:text-ink",
      className,
    )}
    {...props}
  >
    {variant === "add" ? (
      <AppIcon icon={appIcons.actions.create} size="sm" />
    ) : pressed ? (
      <AppIcon icon={appIcons.status.active} size="sm" />
    ) : null}
    {children}
  </button>
);

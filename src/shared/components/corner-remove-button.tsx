import type { ComponentProps } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

type CornerRemoveButtonProps = Omit<
  ComponentProps<"button">,
  "aria-label" | "children" | "type"
> & {
  /* What it removes, such as "Remove Rillaboom" or "Delete Galar sweep". */
  label: string;
};

/*
 * The small × that sits on a card's top-right corner to remove it (a team
 * slot, a Plan), drawn as a corner `bubble`. It shows when the card is hovered or the × is focused;
 * touch screens always show it, and there its tap reaches 44px round the
 * 24px bubble. The card carries `group/removable`.
 */
export const CornerRemoveButton = ({
  className,
  label,
  ...props
}: CornerRemoveButtonProps) => (
  <button
    type="button"
    aria-label={label}
    className={cn(
      "text-ink-2 hover:text-ink bg-surface bubble focus-ring absolute -top-2 -right-2 z-20 grid size-6 place-items-center rounded-full focus-visible:opacity-100 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-[''] pointer-fine:opacity-0 pointer-fine:group-hover/removable:opacity-100",
      className,
    )}
    {...props}
  >
    <AppIcon icon={appIcons.actions.close} size="sm" />
  </button>
);

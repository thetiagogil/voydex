import type { ComponentProps } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

type CornerRemoveButtonProps = Omit<
  ComponentProps<typeof Button>,
  "aria-label" | "children" | "size" | "type" | "variant"
> & {
  /* What it removes, such as "Remove Rillaboom" or "Delete Galar sweep". */
  label: string;
};

/*
 * The small × on the top-right corner of something you can take away (a
 * team slot, a Play's tag). It is the app's small icon button (the outlined
 * `secondary` `icon-xs`, 28px), so it reads as a button you press like any
 * other, centred 4px in from the corner. It shows when the card is hovered
 * or the × is focused; touch screens always show it, and there its tap
 * reaches 44px round it. The card carries `group/removable`.
 */
export const CornerRemoveButton = ({
  className,
  label,
  ...props
}: CornerRemoveButtonProps) => (
  <Button
    type="button"
    variant="secondary"
    size="icon-xs"
    aria-label={label}
    className={cn(
      "absolute -top-2.5 -right-2.5 z-20 focus-visible:opacity-100 pointer-coarse:after:absolute pointer-coarse:after:inset-[-9.5px] pointer-coarse:after:content-[''] pointer-fine:opacity-0 pointer-fine:group-hover/removable:opacity-100",
      className,
    )}
    {...props}
  >
    <AppIcon icon={appIcons.actions.close} size="sm" />
  </Button>
);

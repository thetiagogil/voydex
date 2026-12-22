import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * One picture to pick from a row of them, such as a Pokémon for your icon:
 * a 48px disc that holds the picture, the picked one ringed in the blue.
 * Its tint (a type's wash) comes from the caller's `style` and `tint`.
 */
export const PictureChoice = ({
  children,
  label,
  picked,
  tint = false,
  ...props
}: Omit<
  ComponentProps<"button">,
  "aria-label" | "aria-pressed" | "className" | "type"
> & {
  children: ReactNode;
  label: string;
  picked: boolean;
  /* On a pale wash of a type set in `style` (`--t`), not white. */
  tint?: boolean;
}) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={picked}
    className={cn(
      "focus-ring grid size-12 place-items-center overflow-hidden rounded-full border-2 hover:brightness-95",
      tint ? "type-tint" : "bg-surface",
      picked ? "border-calm" : "border-transparent",
    )}
    {...props}
  >
    {children}
  </button>
);

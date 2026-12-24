import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * One picture to pick from a row of them, such as a Pokémon for your icon:
 * a 48px disc that holds the picture, the picked one ringed in the blue.
 * `sm` is a 32px disc for a row beside other things, its tap reaching 44px on
 * a phone. Its tint (a type's wash) comes from the caller's `style` and `tint`.
 */
export const PictureChoice = ({
  children,
  label,
  picked,
  size = "md",
  tint = false,
  ...props
}: Omit<
  ComponentProps<"button">,
  "aria-label" | "aria-pressed" | "className" | "type"
> & {
  children: ReactNode;
  label: string;
  picked: boolean;
  size?: "md" | "sm";
  /* On a pale wash of a type set in `style` (`--t`), not white. */
  tint?: boolean;
}) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={picked}
    className={cn(
      "focus-ring grid shrink-0 place-items-center rounded-full border-2 hover:brightness-95",
      size === "sm"
        ? "relative size-8 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']"
        : "size-12 overflow-hidden",
      tint ? "type-tint" : "bg-surface",
      picked ? "border-calm" : "border-transparent",
    )}
    {...props}
  >
    {children}
  </button>
);

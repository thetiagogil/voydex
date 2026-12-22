import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * A button with no control look of its own, for words or marks that open
 * something where a pill would be too loud. `inline` is quiet text in a
 * line (a Play's trainer or playtime), a soft tint under the pointer with
 * its padding pulled back so the line never shifts. `marks` is a few marks
 * that open a tip (an evolution's condition): 28px, its reach 44px on a
 * phone.
 */
const plainButtonVariants = {
  inline: "-mx-2 -my-1 cursor-pointer rounded-full px-2 py-1 hover:bg-white/60",
  marks:
    "text-ink-2 hover:text-ink relative inline-flex h-7 min-w-7 cursor-help items-center justify-center gap-1 rounded-full px-1 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']",
} as const;

export const PlainButton = ({
  variant,
  ...props
}: Omit<ComponentProps<"button">, "className" | "type"> & {
  variant: keyof typeof plainButtonVariants;
}) => (
  <button
    type="button"
    data-variant={variant}
    className={cn("focus-ring transition-colors", plainButtonVariants[variant])}
    {...props}
  />
);

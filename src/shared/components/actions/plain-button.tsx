import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * A button that isn't drawn as a pill, for words, marks or a picture that
 * open something where a pill would be too loud. `inline` is quiet text in a
 * line (a Play's trainer or playtime), a soft tint under the pointer with
 * its padding pulled back so the line never shifts. `marks` is a few marks
 * that open a tip (an evolution's condition): 28px, its reach 44px on a
 * phone. `picture` is a round picture, such as your icon on the top bar: a
 * 36px disc with no band, level with the bar's pills, the picture inside
 * dimming a little under the pointer and while its menu is open (`group-hover/avatar`). `tile` is a
 * small grey tile with its words stacked in the middle that opens a tip,
 * such as a region in Statistics. An open place beside it is the same box as
 * an `empty-slot`.
 */
const plainButtonVariants = {
  inline: "-mx-2 -my-1 cursor-pointer rounded-full px-2 py-1 hover:bg-white/60",
  marks:
    "text-ink-2 hover:text-ink relative inline-flex h-7 min-w-7 cursor-help items-center justify-center gap-1 rounded-full px-1 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']",
  picture: "group/avatar grid size-9 place-items-center rounded-full",
  tile: "bg-surface-2 flex w-full min-w-0 cursor-help flex-col items-center gap-1.5 rounded-lg px-2 pt-3 pb-2.5 text-center",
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

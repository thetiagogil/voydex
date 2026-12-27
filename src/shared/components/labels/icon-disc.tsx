import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * The one round tile an icon (or a letter) sits on beside words: a section's
 * icon, a row in You, a fact in Statistics, the add mark on an open slot.
 * `quiet` is the inset grey, for cards and rows; `band` is white with the
 * calm blue, for a tile on the page's band; `count` is the inset grey with
 * the blue of every count, beside a figure (`StatTile`); `letter` holds
 * a letter in place of an icon; `paper` a short word on white, standing on
 * the page's wall. Sizes follow the row it sits in.
 */
export const iconDiscVariants = cva(
  "grid shrink-0 place-items-center rounded-full",
  {
    variants: {
      size: {
        xs: "size-6",
        sm: "size-8",
        md: "size-9",
        lg: "size-11",
        xl: "size-12",
      },
      tone: {
        band: "bg-white text-calm",
        count: "bg-surface-2 text-calm",
        quiet: "bg-surface-2 text-ink-2",
        /* A letter in place of an icon, such as a test account's initial. */
        letter: "bg-surface-2 text-ink-2 copy-strong",
        /* A word on white where it stands on the page's wall: the VS between two teams. */
        paper: "bg-surface text-ink copy-label bubble",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "quiet",
    },
  },
);

export const IconDisc = ({
  className,
  size,
  tone,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof iconDiscVariants>) => (
  <span
    aria-hidden
    className={cn(iconDiscVariants({ size, tone }), className)}
    {...props}
  />
);

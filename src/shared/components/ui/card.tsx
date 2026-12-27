import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/utils/cn";

/*
 * A section card: white on the wall with a thin line, flat. Inside another
 * card, a sheet or a dialog it loses the line and takes the inset fill
 * (`inset` is that inner tile on purpose), and on a tile it is white again
 * (the front page's moments). `lined` keeps its line there: one of a list of
 * cards in a sheet. `interactive` is a card that opens something: it alone has the
 * small solid edge, and it rises a little under the pointer, with
 * everything on it.
 */
const cardVariants = cva(
  "group/card text-card-foreground flex flex-col gap-(--card-spacing) overflow-hidden rounded-2xl p-(--card-spacing) text-15 has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-2xl *:[img:last-child]:rounded-b-2xl",
  {
    variants: {
      /*
       * Two paddings, set here and never on a screen: a section card is
       * 20px on phones and 24px from 640px; a card in a list or a grid of
       * many is 16px. Content that pads itself (a list of rows)
       * takes \`p-0\`.
       */
      size: {
        default:
          "[--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]",
        sm: "rounded-lg [--card-spacing:--spacing(4)]",
      },
      variant: {
        default:
          "bg-surface shadow-card in-data-[slot=card]:bg-surface-2 in-[.tile]:bg-surface in-data-[slot=card]:shadow-none in-data-[slot=dialog-content]:shadow-none in-data-[slot=alert-dialog-content]:shadow-none in-data-[slot=sheet-content]:shadow-none",
        inset: "bg-surface-2",
        lined: "bg-surface shadow-card",
        /*
         * The card takes the focus ring for what opens it, so the ring lifts
         * with it: a link around it (`group/card-link`, its own outline
         * off), or its own action stretched over it (`data-slot="card-open"`)
         * beside others such as a ⋯. Everything on the card lifts along.
         */
        interactive:
          "bg-surface shadow-open transition-[translate,background-color] duration-150 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 motion-safe:group-hover/card-link:-translate-y-0.5 motion-safe:group-focus-visible/card-link:-translate-y-0.5 group-focus-visible/card-link:outline-3 group-focus-visible/card-link:outline-offset-2 group-focus-visible/card-link:outline-(--focus) motion-safe:has-[[data-slot=card-open]:focus-visible]:-translate-y-0.5 has-[[data-slot=card-open]:focus-visible]:outline-3 has-[[data-slot=card-open]:focus-visible]:outline-offset-2 has-[[data-slot=card-open]:focus-visible]:outline-(--focus)",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  },
);

const Card = ({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) => {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(cardVariants({ size, variant }), className)}
      {...props}
    />
  );
};

const CardContent = ({ className, ...props }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  );
};

export { Card, CardContent, cardVariants };

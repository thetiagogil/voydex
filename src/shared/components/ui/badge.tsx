import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/utils/cn";

/*
 * A small label: a pill, never a filled banner. `neutral` is the plain
 * label, white with a thin line on any ground (a rule's kind, a Plan's
 * game, an ability, a fact): one look for every label that only names
 * something, as a tag and a status are. The meaning tones (`ok`, `warn`,
 * `calm`, `danger`, `gold`) are soft fills with deep ink; `tint` takes a
 * type's pale tint from `--t`; `paper` is white with no line, for a label
 * sitting on a tinted picture or band.
 */
const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent font-bold whitespace-nowrap transition-colors aria-invalid:border-danger [&>svg]:pointer-events-none focus-ring",
  {
    variants: {
      variant: {
        neutral: "border-line bg-surface text-ink-2",
        ok: "bg-ok-soft text-ok-deep",
        warn: "bg-warn-soft text-warn-ink",
        calm: "bg-calm-soft text-calm-ink",
        danger: "bg-danger-soft text-danger-deep",
        gold: "bg-gold text-ink",
        tint: "type-tint text-ink-tint",
        // A label on a tinted picture or band (a level, the Shiny mark).
        paper: "bg-white text-ink-2",
      },
      /*
       * `white` keeps a meaning's ink on a white pill with a thin line (a
       * status, `StatusBadge`) instead of its soft fill.
       */
      fill: {
        soft: "",
        white: "border-line bg-surface",
      },
      size: {
        sm: "h-6 px-2.5 text-12 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3.5",
        // 13px with a 14px mark, 28px tall; wraps when it must.
        md: "min-h-7 gap-1.5 px-2.75 py-0.5 copy-label [&>svg]:size-3.5",
        // A figure in a grid: as wide as its cell, so a row reads as a scale.
        cell: "h-7 w-full px-1 text-12 tabular-nums",
      },
    },
    defaultVariants: {
      variant: "neutral",
      fill: "soft",
      size: "sm",
    },
  },
);

const Badge = ({
  className,
  fill = "soft",
  variant = "neutral",
  size = "sm",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) => {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, fill, size }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      control: "badge",
      variant,
      size,
    },
  });
};

export { Badge, badgeVariants };

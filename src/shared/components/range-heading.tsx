import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type RangeHeadingProps = {
  /* Trailing quiet actions, such as "Mark all" (v3 `.bulk`). */
  actions?: ReactNode;
  className?: string;
  /* The count line beside the heading, such as "24 of 151 caught". */
  count?: ReactNode;
  /* `3` under a page or tab heading at level 2. */
  headingLevel?: 2 | 3;
  /*
   * `sm` is one tight line for a phone's long list (the Pokédex's ranges):
   * the title in Nunito 15 beside its count, so more of the list shows.
   */
  size?: "md" | "sm";
  title: ReactNode;
  /*
   * Lets script move focus to the heading (`tabIndex={-1}`), such as after a
   * jump or a bulk change. It never joins the tab order.
   */
  titleFocusable?: boolean;
  /* Give the group `aria-labelledby={titleId}`. */
  titleId?: string;
};

/*
 * The head of a range inside a long list (v3 `.range`): a Baloo 2 20 heading,
 * a count line and trailing actions. It wraps on phones.
 */
export const RangeHeading = ({
  actions,
  className,
  count,
  headingLevel = 2,
  size = "md",
  title,
  titleFocusable = false,
  titleId,
}: RangeHeadingProps) => {
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <div
      data-slot="range-heading"
      className={cn(
        "flex min-w-0 flex-wrap items-baseline gap-y-1.5",
        size === "sm" ? "gap-x-2" : "gap-x-4",
        className,
      )}
    >
      <Heading
        id={titleId}
        tabIndex={titleFocusable ? -1 : undefined}
        className={cn(
          "text-ink rounded-xs",
          size === "sm" ? "copy-strong" : "title-card",
        )}
      >
        {title}
      </Heading>
      {count !== undefined && count !== null ? (
        <span className="copy-note text-ink-2 tabular-nums">{count}</span>
      ) : null}
      {actions ? (
        <div className="ml-auto flex items-center gap-1 self-center">
          {actions}
        </div>
      ) : null}
    </div>
  );
};

import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * One part of a sheet or panel (v3 `.step`): its Baloo 2 heading with a
 * quiet word beside it (`aside`, such as "Optional") or a control at the end
 * of the row (`action`), then its content. Used by the roster's editor, the
 * Team Planner's slot sheet and Team check, and a species sheet. A part of
 * something shown inside a card (Story's open stop, in its panel beside the
 * route) takes `heading="label"`: a card holds small labels, never a section
 * title.
 */
export const SheetSection = ({
  action,
  aside,
  children,
  className,
  heading = "title",
  title,
}: {
  action?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  /* `label` is the small quiet label of a part inside a card. */
  heading?: "label" | "title";
  title: ReactNode;
}) => (
  <section
    className={cn(
      "grid min-w-0",
      heading === "label" ? "gap-2" : "gap-4",
      className,
    )}
  >
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <div className="flex min-w-0 items-baseline gap-3">
        <h3
          className={
            /* A label is Nunito: nothing under 16px is Baloo 2. */
            heading === "label"
              ? "text-ink-3 copy-label font-sans"
              : "title-card"
          }
        >
          {title}
        </h3>
        {aside ? <span className="text-ink-3 copy-meta">{aside}</span> : null}
      </div>
      {action}
    </div>
    {children}
  </section>
);

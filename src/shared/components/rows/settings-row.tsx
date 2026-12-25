import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type SettingsRowProps = {
  /* The control at the end: a button, a switch, chips or a pending marker. */
  children: ReactNode;
  className?: string;
  description?: ReactNode;
  title: ReactNode;
  /* Ties the row's words to its control, such as a switch's `aria-labelledby`. */
  titleId?: string;
  /* The name the tour points at it by. */
  "data-tour"?: string;
};

/*
 * A settings row (v3 `.trow`): what it is, one line on what it means, and its
 * control at the end; space separates the rows. On phones the control drops
 * below the words, a button as wide as the row. App settings and Play
 * settings.
 */
export const SettingsRow = ({
  children,
  className,
  description,
  title,
  titleId,
  "data-tour": tour,
}: SettingsRowProps) => (
  <div
    data-slot="settings-row"
    data-tour={tour}
    className={cn(
      "flex flex-col items-start gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
      className,
    )}
  >
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-1">
      <p id={titleId} className="copy-strong">
        {title}
      </p>
      {description ? (
        <div className="text-ink-2 copy-meta wrap-anywhere">{description}</div>
      ) : null}
    </div>
    {/*
     * On a phone the control takes the row's width under the words, and a
     * button fills it, so every row's button lines up for a thumb.
     */}
    <div className="flex max-w-full min-w-0 shrink-0 flex-wrap items-center gap-2 max-sm:w-full max-sm:*:data-[slot=button]:w-full max-sm:[&>a]:w-full">
      {children}
    </div>
  </div>
);

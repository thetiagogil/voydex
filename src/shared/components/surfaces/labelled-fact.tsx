import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type LabelledFactProps = {
  /* The value. */
  children: ReactNode;
  /* Its place in the list's grid only. */
  className?: string;
  /* What the value means, under it. */
  detail?: ReactNode;
  /* One line of `detail`, cut where it must be, so facts in a row stay level. */
  detailOneLine?: boolean;
  /* Nothing recorded: the value is a quiet placeholder. */
  empty?: boolean;
  /* More about the value, before its detail, such as a nature's stats. */
  extra?: ReactNode;
  label: ReactNode;
};

/*
 * One fact to read: a small label over its value, and what it means under
 * it. It goes in a `<dl>`, which lays the facts out.
 */
export const LabelledFact = ({
  children,
  className,
  detail,
  detailOneLine = false,
  empty = false,
  extra,
  label,
}: LabelledFactProps) => (
  <div data-slot="labelled-fact" className={cn("min-w-0", className)}>
    <dt className="text-ink-2 copy-label flex h-5 items-center gap-1.5">
      {label}
    </dt>
    <dd
      className={cn(
        "text-15 mt-0.5 flex min-h-6 items-center gap-2 wrap-break-word",
        empty ? "text-ink-3 font-semibold" : "font-extrabold",
      )}
    >
      {children}
    </dd>
    {extra ? <dd className="mt-0.5">{extra}</dd> : null}
    {detail ? (
      <dd
        className={cn(
          "text-ink-2",
          detailOneLine ? "copy-meta h-5 truncate leading-5" : "copy-note",
        )}
      >
        {detail}
      </dd>
    ) : null}
  </div>
);

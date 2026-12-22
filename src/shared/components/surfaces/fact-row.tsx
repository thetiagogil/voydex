import { Fragment, type ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type FactRowProps = {
  className?: string;
  /*
   * `space` (default): facts about one thing, such as a level and a gender
   * or a status, a playtime and a date. They stand apart by space alone,
   * the Play header's gap. `line`: names of one kind, such as games or
   * abilities, where space alone would run "Water Absorb" into "Damp".
   * Each gets a thin line before it.
   */
  divide?: "line" | "space";
  /* Empty facts (null, false, "") are left out. */
  facts: readonly ReactNode[];
  /*
   * False keeps the row on one line, such as a tab's "Team | Roster" or a
   * closed section's summary.
   */
  wrap?: boolean;
  /* `div` for a row that sits on its own; `span` inside a line of text. */
  as?: "div" | "p" | "span";
};

const isShown = (fact: ReactNode) =>
  fact !== null && fact !== undefined && fact !== false && fact !== "";

/*
 * A row of small facts, never strung on dots. It wraps where it must, and a
 * wrapped line never starts with a line mark: the row sits one mark's width
 * left of its clip. Screen readers hear a comma between facts.
 */
export const FactRow = ({
  as: Tag = "span",
  className,
  divide = "space",
  facts,
  wrap = true,
}: FactRowProps) => {
  const shown = facts.filter(isShown);

  if (!shown.length) {
    return null;
  }

  /*
   * On one line the last fact gives way: too long for the line, it ends in
   * "…", and the ones before it keep their width.
   */
  const items = shown.map((fact, index) => {
    const factClassName = wrap
      ? "min-w-0"
      : index === shown.length - 1
        ? "min-w-0 truncate"
        : "shrink-0";
    const text = <span className={factClassName}>{fact}</span>;

    return (
      <Fragment key={index}>
        {index ? <span className="sr-only">, </span> : null}
        {divide === "line" ? (
          <span
            className={cn(
              "inline-flex items-center gap-2",
              wrap || index === shown.length - 1 ? "min-w-0" : "shrink-0",
            )}
          >
            <span
              aria-hidden
              className="h-3.5 w-px shrink-0 bg-current opacity-40"
            />
            {text}
          </span>
        ) : (
          text
        )}
      </Fragment>
    );
  });

  if (divide === "line") {
    return (
      <Tag
        data-slot="fact-row"
        className={cn("flex min-w-0 overflow-hidden", className)}
      >
        <span
          className={cn(
            "justify-[inherit] -ml-2.25 flex min-w-0 items-center gap-x-2 gap-y-0.5",
            wrap && "flex-wrap",
          )}
        >
          {items}
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      data-slot="fact-row"
      className={cn(
        "flex min-w-0 items-center gap-x-4 gap-y-0.5",
        wrap ? "flex-wrap" : "overflow-hidden",
        className,
      )}
    >
      {items}
    </Tag>
  );
};

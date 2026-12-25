"use client";

import * as React from "react";
import { cn } from "@/shared/utils/cn";
import { rowInteractionVariants } from "@/shared/components/ui/row-interaction";

/*
 * Tables are quiet chrome: small column heads on a strip of the inset fill,
 * 40px tall with round ends, and rows between hairlines. Their data keeps its
 * colour. A column with `narrow="hide"` on its head and cells leaves on a
 * phone under 380px wide, where its value sits elsewhere in the row.
 */
type NarrowColumnProps = { narrow?: "hide" };

const narrowColumnClassName = "max-[379px]:data-[narrow=hide]:hidden";

const Table = ({ className, ...props }: React.ComponentProps<"table">) => {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("text-13 w-full caption-bottom", className)}
        {...props}
      />
    </div>
  );
};

const TableHeader = ({
  className,
  ...props
}: React.ComponentProps<"thead">) => {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-0 [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  );
};

const TableBody = ({ className, ...props }: React.ComponentProps<"tbody">) => {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
};

const TableRow = ({ className, ...props }: React.ComponentProps<"tr">) => {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        rowInteractionVariants(),
        "border-line has-aria-expanded:bg-surface-2 data-[state=selected]:bg-select-soft border-b",
        className,
      )}
      {...props}
    />
  );
};

const TableHead = ({
  className,
  narrow,
  ...props
}: React.ComponentProps<"th"> & NarrowColumnProps) => {
  return (
    <th
      data-slot="table-head"
      data-narrow={narrow}
      className={cn(
        "copy-mark bg-surface-2 text-ink-2 h-10 px-2.5 text-left align-middle whitespace-nowrap first:rounded-l-sm last:rounded-r-sm has-[[role=checkbox]]:pr-0",
        /* The strip starts at the next head once the first one leaves. */
        "max-[379px]:[[data-narrow=hide]:first-child+&]:rounded-l-sm",
        narrowColumnClassName,
        className,
      )}
      {...props}
    />
  );
};

const TableCell = ({
  className,
  narrow,
  ...props
}: React.ComponentProps<"td"> & NarrowColumnProps) => {
  return (
    <td
      data-slot="table-cell"
      data-narrow={narrow}
      className={cn(
        "px-2.5 py-2.5 align-middle whitespace-nowrap has-[[role=checkbox]]:pr-0",
        narrowColumnClassName,
        className,
      )}
      {...props}
    />
  );
};

const TableCaption = ({
  className,
  ...props
}: React.ComponentProps<"caption">) => {
  return (
    <caption
      data-slot="table-caption"
      className={cn("copy-meta text-ink-2 mt-4", className)}
      {...props}
    />
  );
};

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
};

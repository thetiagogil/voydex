import * as React from "react";
import {
  fieldFocusClassName,
  fieldSurfaceClassName,
} from "@/shared/components/ui/field-surface";
import { cn } from "@/shared/utils/cn";

/*
 * A paragraph field: it grows with its words from 96px; `lg` starts at
 * 128px, for a note written at length.
 */
const Textarea = ({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"textarea"> & { size?: "default" | "lg" }) => {
  return (
    <textarea
      data-slot="textarea"
      data-size={size}
      className={cn(
        fieldSurfaceClassName,
        fieldFocusClassName,
        "text-16 sm:text-15 placeholder:text-ink-3 flex field-sizing-content w-full rounded-lg px-4 py-3 leading-normal font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        size === "lg" ? "min-h-32" : "min-h-24",
        className,
      )}
      {...props}
    />
  );
};

export { Textarea };

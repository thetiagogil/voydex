import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * A small grey tile you can press, its words stacked in the middle, such as
 * a region in Statistics that opens its tip. An open place beside it is the
 * same box as an `empty-slot`.
 */
export const TileButton = ({
  className,
  ...props
}: Omit<ComponentProps<"button">, "type">) => (
  <button
    type="button"
    className={cn(
      "bg-surface-2 focus-ring flex w-full min-w-0 cursor-help flex-col items-center gap-1.5 rounded-lg px-2 pt-3 pb-2.5 text-center",
      className,
    )}
    {...props}
  />
);

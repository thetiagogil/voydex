"use client";

import { type ComponentProps, type RefObject, useRef } from "react";

import { useScrollFade } from "@/shared/hooks/use-scroll-fade";
import { cn } from "@/shared/utils/cn";

type ScrollRowProps = Omit<ComponentProps<"div">, "ref"> & {
  ref?: RefObject<HTMLDivElement | null>;
};

/*
 * A row that scrolls sideways with no scrollbar, its ends fading while
 * there is more that way (`useScrollFade`), for a row of tabs, links or
 * marks that may not fit. A component that is its own scroller (the
 * `SegmentedControl`'s track, the `Carousel`) uses the hook instead.
 */
export const ScrollRow = ({ className, ref, ...props }: ScrollRowProps) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const rowRef = ref ?? ownRef;

  useScrollFade(rowRef);

  return (
    <div
      ref={rowRef}
      data-slot="scroll-row"
      className={cn("no-scrollbar scroll-fade overflow-x-auto", className)}
      {...props}
    />
  );
};

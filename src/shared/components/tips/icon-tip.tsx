"use client";

import type { ReactElement } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * A hover and focus label for any element: an icon-only action naming
 * itself, or a picture, mark or chip saying more. Never the browser's `title`
 * attribute. The trigger keeps its own accessible name (an `aria-label` or
 * hidden text); the tip only shows the label to sighted users.
 */
export const IconTip = ({
  keys,
  label,
  side,
  trigger,
}: {
  /* The quick key that does the same, quieter after the label. */
  keys?: string;
  /* Without a label there is no tip, only the trigger. */
  label: string | null | undefined;
  /* Where it opens: above unless the trigger needs it elsewhere. */
  side?: "bottom" | "right" | "top";
  trigger: ReactElement;
}) =>
  label ? (
    <Tooltip>
      <TooltipTrigger render={trigger} />
      <TooltipContent side={side}>
        {label}
        {keys ? (
          <kbd className="text-ink-2 ml-2 font-[inherit]">{keys}</kbd>
        ) : null}
      </TooltipContent>
    </Tooltip>
  ) : (
    trigger
  );

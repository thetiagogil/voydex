import type { ReactNode } from "react";

import {
  ExplanatoryTip,
  tipWordsClassName,
} from "@/shared/components/explanatory-tip";
import { cn } from "@/shared/utils/cn";

/*
 * The end of a cut list where opening it in place would move what sits
 * beside it (a card kept level with its neighbour): "10 other types", its
 * words a control that opens the rest in a tip card on hover, a tap or
 * Enter, on a phone too. Everywhere else a list opens in its own line
 * (`CutList`). The words keep the sentence's size, bold in ink with the
 * dotted line of every name that opens a tip (`tipWordsClassName`). A tip
 * never cuts its own list: a tip that opens another tip is no place to
 * stop, so it shows the whole list.
 */
export const MoreTip = ({
  children,
  content,
  count,
  label,
}: {
  /* Words in place of "{count} more", such as "12 other types". */
  children?: ReactNode;
  /* A `TipCard` (tip-parts) holding the rest. */
  content: ReactNode;
  count: number;
  /*
   * The name a screen reader hears, when the words alone don't say what is
   * left ("4 more places"). It starts with the words, so a spoken command
   * that names them still finds it.
   */
  label?: string;
}) => (
  <ExplanatoryTip
    content={content}
    trigger={
      <button
        type="button"
        aria-label={label}
        data-more-tip=""
        className={cn(tipWordsClassName, "text-ink font-bold")}
      />
    }
  >
    {children ?? `${count} more`}
  </ExplanatoryTip>
);

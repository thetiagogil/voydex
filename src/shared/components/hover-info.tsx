"use client";

import type { ReactNode } from "react";

import { TipNamed } from "@/shared/components/tip-parts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * What a value is, on hover only, where a press already does something
 * else: a field showing its pick (a press opens the list) and an option's
 * name in a picker's list (a press picks it). The card is the value's `name`
 * over what it does, such as an ability's effect, or a `card` of the
 * caller's (a move's). The wrapper is always there, switched off without
 * either, so the field inside never remounts (and keeps its focus) as a
 * pick gains or loses one. Pair it with the field's `aria-description`, or
 * the option's hidden words, for screen readers. A touch screen opens an
 * option's tip from the faint "i" at its row's end (`ExplanatoryTip`
 * `subtle`).
 */
export const HoverInfo = ({
  card,
  children,
  info,
  inline = false,
  name,
  side,
}: {
  /* A whole card in place of the name and words. */
  card?: ReactNode;
  children: ReactNode;
  info?: string | null;
  /* An option's name in a line of words, rather than a whole field. */
  inline?: boolean;
  /* The picked value's name, the card's head. */
  name?: string | null;
  side?: "bottom" | "right" | "top";
}) => {
  const content =
    card ?? (info && name ? <TipNamed name={name}>{info}</TipNamed> : null);

  return (
    <Tooltip disabled={!content}>
      <TooltipTrigger render={inline ? <span /> : <div className="min-w-0" />}>
        {children}
      </TooltipTrigger>
      {content ? (
        <TooltipContent side={side} variant="card">
          {content}
        </TooltipContent>
      ) : null}
    </Tooltip>
  );
};

"use client";

import { useRef, useState, type ReactNode } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * What a field's picked value is, on hover only, as a press opens the list:
 * the value's `card`, such as an ability's effect or a move's figures. The
 * wrapper is always there, switched off without a card, so the field inside
 * never remounts (and keeps its focus) as a pick gains or loses one. While
 * the field's list is open the tip stays shut, as each option in the list
 * opens its own from its row (`OptionTip`). Pair it with the field's
 * `aria-description` for screen readers.
 */
export const HoverInfo = ({
  card,
  children,
}: {
  /* The picked value's `TipCard`. */
  card?: ReactNode;
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLDivElement>(null);

  return (
    <Tooltip
      disabled={!card}
      open={open}
      onOpenChange={(nextOpen) => {
        if (
          nextOpen &&
          field.current?.querySelector('[aria-expanded="true"]')
        ) {
          return;
        }

        setOpen(nextOpen);
      }}
    >
      <TooltipTrigger
        render={<div ref={field} className="min-w-0" />}
        data-tip={card ? "hover" : undefined}
        /* A key opens the list or moves on, so the tip has had its say. */
        onKeyDown={() => setOpen(false)}
      >
        {children}
      </TooltipTrigger>
      {card ? <TooltipContent variant="card">{card}</TooltipContent> : null}
    </Tooltip>
  );
};

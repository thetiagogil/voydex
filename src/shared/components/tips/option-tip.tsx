"use client";

import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { isMobileWidth } from "@/shared/hooks/use-mobile";
import {
  Tooltip,
  TooltipContent,
  tooltipDelay,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * What every list with option tips shares: where the pointer last really
 * was, and whether something scrolled since. A list that scrolls under a
 * still pointer puts other rows beneath it, and the browser then reports
 * the pointer entering them. Those rows stay quiet until the pointer itself
 * moves.
 */
const pointer = { x: Number.NaN, y: Number.NaN };
let scrolledSincePointerMoved = false;
let mountedRows = 0;
/* The tips a scroll closes. */
const openTips = new Set<() => void>();

/* A long tip scrolling its own inside is no list moving. */
const tipSelector =
  '[data-slot="tooltip-content"], [data-slot="popover-content"]';

const onScroll = (event: Event) => {
  if (event.target instanceof Element && event.target.closest(tipSelector)) {
    return;
  }

  scrolledSincePointerMoved = true;

  for (const close of openTips) {
    close();
  }
};

/* Scrolls don't bubble, so they are heard on their way down the page. */
const scrollListenerOptions = { capture: true, passive: true };

const watchScrolls = () => {
  if (mountedRows === 0) {
    scrolledSincePointerMoved = false;
    document.addEventListener("scroll", onScroll, scrollListenerOptions);
  }

  mountedRows += 1;

  return () => {
    mountedRows -= 1;

    if (mountedRows === 0) {
      document.removeEventListener("scroll", onScroll, scrollListenerOptions);
    }
  };
};

type OptionTipProps = {
  /* The option's `TipCard`. Without one the row is drawn as it is. */
  card?: ReactNode;
  /* What the row shows. */
  children: ReactNode;
  /* The list's own item, without its children: a `ComboboxItem`, a `SelectItem`. */
  row: ReactElement<{ children?: ReactNode }>;
};

const OptionTipRow = ({
  card,
  children,
  row,
}: OptionTipProps & { card: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const afterScroll = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => watchScrolls(), []);

  useEffect(() => () => clearTimeout(afterScroll.current), []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const close = () => setOpen(false);

    openTips.add(close);

    return () => {
      openTips.delete(close);
    };
  }, [open]);

  const notePointer = (event: PointerEvent) => {
    if (
      event.pointerType !== "mouse" ||
      (event.clientX === pointer.x && event.clientY === pointer.y)
    ) {
      return;
    }

    pointer.x = event.clientX;
    pointer.y = event.clientY;

    if (!scrolledSincePointerMoved || isMobileWidth()) {
      return;
    }

    /*
     * The pointer moved again after a scroll: the row under it opens its tip
     * as any hover would, since no new "enter" tells the tooltip to.
     */
    scrolledSincePointerMoved = false;
    clearTimeout(afterScroll.current);
    afterScroll.current = setTimeout(() => setOpen(true), tooltipDelay);
  };

  return (
    <Tooltip
      open={open}
      onOpenChange={(nextOpen, details) => {
        /*
         * Only the pointer opens it. A searchable list never gives its rows
         * the focus, so the keyboard would open these in some lists and not
         * in others. At a phone's width the list is as wide as the window,
         * so the card would land on the rows: there the "i" opens it.
         */
        if (
          nextOpen &&
          (details.reason !== "trigger-hover" ||
            scrolledSincePointerMoved ||
            isMobileWidth())
        ) {
          return;
        }

        setOpen(nextOpen);
      }}
    >
      <TooltipTrigger
        /*
         * The row keeps the id its list gave it, which the list names as its
         * highlighted option, not the tooltip's.
         */
        render={(props) => {
          const rowProps = { ...props };

          delete rowProps.id;

          return cloneElement(row, rowProps);
        }}
        /* A row of an open list, not something on the page to light. */
        data-tip={undefined}
        onPointerEnter={notePointer}
        onPointerMove={notePointer}
        onPointerLeave={() => clearTimeout(afterScroll.current)}
      >
        {children}
        <ExplanatoryTip inert content={card} triggerVariant="subtle" />
      </TooltipTrigger>
      {/* Clear of the list's panel: its padding and a gap. */}
      <TooltipContent side="right" sideOffset={14} variant="card">
        {card}
      </TooltipContent>
    </Tooltip>
  );
};

/*
 * An option in a picker's list that has more to say than its name: an
 * ability's effect, a move's figures, the rules in a preset. The whole row
 * opens the tip on hover, beside the list, since a press picks the row. The
 * tip closes as soon as anything scrolls, and comes back when the pointer
 * next moves. A touch screen, which has no hover, and a window as narrow as
 * a phone, where the list leaves the card no room, open it from a faint "i"
 * at the row's end (`ExplanatoryTip` `subtle`). Give the row the same words
 * for a screen reader. Every list's option tips go through here: a select
 * (`SelectControl`), the move slots, the rule and tag picker.
 */
export const OptionTip = ({ card, children, row }: OptionTipProps) =>
  card ? (
    <OptionTipRow card={card} row={row}>
      {children}
    </OptionTipRow>
  ) : (
    cloneElement(row, undefined, children)
  );

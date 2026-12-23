"use client";

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { tooltipDelay } from "@/shared/components/ui/tooltip";
import { TipBody, TipCard, TipText } from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

const hoverCloseDelay = 100;

type ExplanatoryTipProps = Pick<
  ComponentProps<typeof PopoverContent>,
  "align" | "alignOffset" | "side" | "sideOffset"
> & {
  children?: ReactNode;
  /*
   * A `TipCard` (tip-parts), which draws its own frame. Plain words become a
   * card with only an inside.
   */
  content: ReactNode;
  /*
   * Inside a list's row (a select's option): the dot opens on hover or its
   * own press but never takes focus or picks the row. Give the row the same
   * words for a screen reader, as the dot is hidden from it.
   */
  inert?: boolean;
  nativeButton?: ComponentProps<typeof PopoverTrigger>["nativeButton"];
  pinOnPress?: boolean;
  /* A trigger of the caller's own: a tile, a chip, a card's words. */
  trigger?: NonNullable<ComponentProps<typeof PopoverTrigger>["render"]>;
  /*
   * The trigger's accessible name where its words alone don't say what
   * opens ("Why Team health reads Weak"). It starts with or holds the
   * words, so a spoken command that names them still finds it.
   */
  triggerLabel?: string;
  /*
   * `info` is the "i"; `warn` and `danger` turn it into a soft "!" that
   * flags something to look at (a Plan slot that needs something).
   */
  triggerTone?: InfoDotTone;
  /*
   * One look per place. `words` (the default) is the rule everywhere: the
   * name itself opens its tip (an ability, a move, a rule, a card's title),
   * with a dotted line under it that says so before any hover, on a phone
   * too. `subtle` is a faint "i" at the end of a picker's row, on a touch
   * screen and at a phone's width, as a press there picks the row; a mouse
   * in a wider window opens the tip from the whole row (`OptionTip`). `raised` is the 24px white bubble, a
   * mark on a card's corner that says the card has something to know (a
   * collectible that needs something, a warning). `mark` is a bare 24px
   * mark of the caller's own (its `children`: an item's sprite, a note),
   * which stands for what the tip says; name it with `triggerLabel`.
   */
  triggerVariant?: InfoDotVariant;
};

type InfoDotVariant = "mark" | "raised" | "subtle" | "words";
type InfoDotTone = "danger" | "info" | "warn";

const infoDotToneClassNames: Record<InfoDotTone, string> = {
  danger: "bg-danger-soft text-danger-deep hover:text-danger-deep",
  info: "",
  warn: "bg-warn-soft text-warn-ink hover:text-warn-ink",
};

/* A round mark with at least a 38px hit area, 44px on phones. */
const infoDotClassName =
  "text-ink-2 hover:text-ink relative inline-grid shrink-0 cursor-help place-items-center rounded-full align-middle transition-colors focus-ring";

const infoDotVariantClassNames: Record<
  Exclude<InfoDotVariant, "words">,
  { dot: string; glyph: string }
> = {
  mark: {
    dot: "size-6 after:absolute after:-inset-1 max-md:after:-inset-2.5",
    glyph: "",
  },
  raised: {
    dot: "bg-surface bubble size-6 after:absolute after:-inset-2 max-md:after:-inset-2.5",
    glyph: "text-13",
  },
  subtle: {
    dot: "text-ink-3 size-3.5 opacity-60 hover:opacity-100 md:pointer-fine:hidden after:absolute after:-inset-2.5 max-md:after:-inset-3.75",
    glyph: "",
  },
};

/*
 * Words that open a tip: they keep the line's size, weight and colour, with
 * soft dots under them (`tip-words`, full colour under the pointer), and reach
 * 44px tall on a phone. Inline, so a long name wraps or cuts with its line.
 */
const tipWordsClassName =
  "tip-words focus-ring relative cursor-help rounded-xs max-md:after:absolute max-md:after:-inset-x-1 max-md:after:-inset-y-3.25 max-md:after:content-['']";

/* Tip words as a span, for a trigger inside a line (a moment's words). */
export const TipWords = ({ className, ...props }: ComponentProps<"span">) => (
  <span className={cn(tipWordsClassName, className)} {...props} />
);

/*
 * Tip words as a button, for words that are a control of their own ("10
 * other types"); `strong` sets them bold in ink.
 */
export const TipWordsButton = ({
  strong = false,
  ...props
}: Omit<ComponentProps<"button">, "className" | "type"> & {
  strong?: boolean;
}) => (
  <button
    type="button"
    className={cn(tipWordsClassName, strong && "text-ink font-bold")}
    {...props}
  />
);

export const ExplanatoryTip = ({
  align,
  alignOffset,
  children,
  content,
  inert = false,
  nativeButton,
  pinOnPress = true,
  side = "top",
  sideOffset,
  trigger,
  triggerLabel,
  triggerTone = "info",
  triggerVariant = "words",
}: ExplanatoryTipProps) => {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const openedByKeyboardFocus = useRef(false);
  const pinned = useRef(false);
  const pointerFocus = useRef(false);
  const closedByEscape = useRef(false);

  const close = () => {
    openedByKeyboardFocus.current = false;
    pinned.current = false;
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen, details) => {
        if (details.reason === "trigger-press" && !pinOnPress) {
          return;
        }

        if (details.reason === "trigger-hover" && pinned.current) {
          return;
        }

        /* Focus inside the tip goes back to the trigger as Escape closes it. */
        closedByEscape.current =
          !nextOpen &&
          details.reason === "escape-key" &&
          Boolean(
            document.activeElement?.closest('[data-slot="popover-content"]'),
          );

        if (details.reason === "trigger-press") {
          pinned.current = nextOpen;
          openedByKeyboardFocus.current = false;
        } else if (!nextOpen) {
          pinned.current = false;
          openedByKeyboardFocus.current = false;
        }

        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        openOnHover
        delay={tooltipDelay}
        closeDelay={hoverCloseDelay}
        nativeButton={
          inert || (!trigger && triggerVariant === "words")
            ? false
            : nativeButton
        }
        /* In a list's row it is no control of its own: never a tab stop. */
        {...(inert ? { role: "presentation", tabIndex: -1 } : {})}
        /* Focus stays here while the tip shows, so the trigger reads it. */
        aria-describedby={open && !inert ? contentId : undefined}
        render={
          trigger ??
          (triggerVariant === "words" ? (
            /* A span, so the words wrap or cut with their line. */
            <span aria-label={triggerLabel} className={tipWordsClassName} />
          ) : inert ? (
            <span
              aria-hidden
              className={cn(
                infoDotClassName,
                infoDotVariantClassNames[triggerVariant].dot,
                infoDotToneClassNames[triggerTone],
              )}
              /* Its own press opens the tip; the row under it stays unpicked. */
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              onMouseUp={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
              onPointerUp={(event) => event.stopPropagation()}
            />
          ) : (
            <button
              type="button"
              aria-label={triggerLabel ?? "More information"}
              className={cn(
                infoDotClassName,
                infoDotVariantClassNames[triggerVariant].dot,
                infoDotToneClassNames[triggerTone],
              )}
            />
          ))
        }
        onFocus={(event) => {
          /* Focus coming back to the trigger as Escape closes the tip keeps it closed. */
          if (closedByEscape.current) {
            closedByEscape.current = false;
            return;
          }

          if (
            !pointerFocus.current &&
            event.currentTarget.matches(":focus-visible")
          ) {
            openedByKeyboardFocus.current = true;
            pinned.current = false;
            setOpen(true);
          }
        }}
        onPointerDown={() => {
          pointerFocus.current = true;
        }}
        onPointerUp={() => {
          pointerFocus.current = false;
        }}
        onPointerCancel={() => {
          pointerFocus.current = false;
        }}
        onKeyDown={(event) => {
          if (!pinOnPress) {
            return;
          }

          if (event.key !== "Enter" && event.key !== " ") {
            return;
          }

          event.preventDefault();

          if (!open) {
            pinned.current = true;
            openedByKeyboardFocus.current = false;
            setOpen(true);
            return;
          }

          if (openedByKeyboardFocus.current) {
            openedByKeyboardFocus.current = false;
            pinned.current = true;
            return;
          }

          close();
        }}
      >
        {children ??
          (trigger || triggerVariant === "words" ? null : triggerVariant ===
            "subtle" ? (
            <AppIcon icon={appIcons.status.info} size="sm" />
          ) : (
            <span
              aria-hidden
              className={cn(
                "leading-none font-extrabold",
                infoDotVariantClassNames[triggerVariant].glyph,
              )}
            >
              {triggerTone === "info" ? "i" : "!"}
            </span>
          ))}
      </PopoverTrigger>
      <PopoverContent
        id={contentId}
        /*
         * Tabbing onto the trigger opens the tip but leaves focus, and its
         * ring, on the trigger. A press moves focus into the tip.
         */
        initialFocus={() => !openedByKeyboardFocus.current}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        /* The card inside draws the frame, so the popup itself is bare. */
        className="w-fit max-w-[calc(100vw-2rem)] gap-0 rounded-none bg-transparent p-0 shadow-none"
      >
        {typeof content === "string" ? (
          <TipCard>
            <TipBody>
              <TipText>{content}</TipText>
            </TipBody>
          </TipCard>
        ) : (
          content
        )}
      </PopoverContent>
    </Popover>
  );
};

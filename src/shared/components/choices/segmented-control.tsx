"use client";

import { getTabChange, Link } from "@/shared/components/actions/link";
import { type CSSProperties, type ReactNode, useRef } from "react";

import { IconTip } from "@/shared/components/tips/icon-tip";
import { getTabPillClassName } from "@/shared/components/choices/tab-pill";
import { useInFilterBar } from "@/shared/components/rows/filter-bar-controls";
import { useScrollFade } from "@/shared/hooks/use-scroll-fade";
import { cn } from "@/shared/utils/cn";

export type SegmentedControlOption<TValue extends string> = {
  count?: number | string;
  /*
   * The current section without being the exact page, such as Pokémon while
   * a Pokémon's entry is open. It takes the selected style and, as a link,
   * `aria-current="true"` (the exact page gets `aria-current="page"`).
   */
  current?: boolean;
  /* Shown but not available: never selectable, and a link loses its href. */
  disabled?: boolean;
  /*
   * Why a disabled option isn't available, such as "Not available yet". It
   * shows as a tooltip and joins the accessible name, and the option stays
   * focusable (`aria-disabled`) so keyboard users can reach the reason.
   */
  disabledReason?: string;
  /*
   * A leading colour dot filled with `--game`, such as a version's colour:
   * pass `getGameColourStyle(slug)`. Decorative; the label carries the name.
   */
  dot?: CSSProperties;
  /*
   * Makes the option a link, for a switch between pages: it works before
   * hydration and marks the current one with `aria-current`.
   */
  href?: string;
  icon?: ReactNode;
  label: string;
  value: TValue;
};

type SegmentedControlProps<TValue extends string> = {
  ariaLabel: string;
  /* The name the tour points at it by. */
  "data-tour"?: string;
  className?: string;
  /* Options share the row's width equally. */
  fullWidth?: boolean;
  /*
   * Each option shows only its icon, its label in a tooltip and for screen
   * readers: a switch of buttons that has to fit a full toolbar line (List and Grid);
   * link options keep their label.
   */
  iconOnly?: boolean;
  /* Not needed when every option is a link. */
  onValueChange?: (value: TValue) => void;
  /*
   * On phones the row runs edge to edge in one line and scrolls sideways
   * (a scope picker in a page head); from `sm` up it wraps in place.
   */
  phoneScroll?: boolean;
  /*
   * On phones the options share the whole row and never scroll: each is as
   * wide as its words and grows to fill the row, so a short switch (a page's
   * two or three tabs) shows all it has. Under 380px the counts step aside
   * to keep every label whole.
   */
  phoneFit?: boolean;
  /*
   * Every pill the same width, for a row of short marks that reads as a
   * scale (the generations I to IX), so the row doesn't step in and out.
   */
  evenWidth?: boolean;
  options: readonly SegmentedControlOption<TValue>[];
  /*
   * Pills are 36px tall on every screen, so they line up with small buttons;
   * `sm` has the tighter padding, for a short row. A `segment` track is 48px
   * with its options, or 36px as `sm`, as it is in a filter bar unless
   * given. `tabs` have one size.
   */
  size?: "md" | "sm";
  /*
   * `strong` (the solid blue with a white label) is the default for a
   * `segment` switch; `soft` is the selected tint, the default for `pills`.
   * Pills that pick a scope (which Pokédex, Story journey, collectible set
   * or version) take `strong`; filters stay soft. A pill set on a surface
   * already wearing the soft tint (the game shelf's generation marks) takes
   * `strong` too, where the soft tint would disappear. `tabs` are always
   * the solid blue.
   */
  selectedTone?: "soft" | "strong";
  /* `null` when no option is the exact page or value. */
  value: TValue | null;
  /*
   * `pills`: separate white pills, for filters and scope pickers. `segment`:
   * one track, for a switch between modes; it scrolls sideways rather than
   * overflow. `tabs`: the tabs under a page's title that switch what the
   * whole page shows (the Library's, the Collection's), drawn as a Play's
   * tabs are (`getTabPillClassName`). `quiet-tabs`: a phone's switch between
   * a section's views (a Play's Story, Pokédex and Collectibles): plain words
   * 36px tall that reach a 44px tap, the current one in a white pill (its
   * row sits on the band), so the row costs the page little height. See `selectedTone` for how the
   * first two mark their pick.
   */
  variant?: "pills" | "quiet-tabs" | "segment" | "tabs";
};

type SegmentedOptionState = {
  ariaCurrent: "page" | "true" | undefined;
  isActive: boolean;
  isDisabled: boolean;
  isSelected: boolean;
};

/* What an option is: the exact value, the current section, or neither. */
export const getSegmentedOptionState = <TValue extends string>(
  option: SegmentedControlOption<TValue>,
  value: TValue | null,
): SegmentedOptionState => {
  const isDisabled = option.disabled === true;
  const isSelected = !isDisabled && option.value === value;
  const isCurrent = !isDisabled && !isSelected && option.current === true;

  return {
    ariaCurrent: isSelected ? "page" : isCurrent ? "true" : undefined,
    isActive: isSelected || isCurrent,
    isDisabled,
    isSelected,
  };
};

export const SegmentedControl = <TValue extends string>({
  ariaLabel,
  className,
  "data-tour": tour,
  evenWidth = false,
  fullWidth = false,
  iconOnly = false,
  onValueChange,
  options,
  phoneFit = false,
  phoneScroll = false,
  selectedTone: selectedToneProp,
  size: sizeProp,
  value,
  variant = "pills",
}: SegmentedControlProps<TValue>) => {
  const inFilterBar = useInFilterBar();
  const size = sizeProp ?? (inFilterBar && variant === "segment" ? "sm" : "md");
  const selectedTone =
    variant === "tabs"
      ? "strong"
      : (selectedToneProp ?? (variant === "segment" ? "strong" : "soft"));
  const isNavigation = options.some((option) => option.href !== undefined);
  /* Tabs slide the page under them the way the pick lies. */
  const isTabs = variant === "tabs" || variant === "quiet-tabs";
  const currentIndex = options.findIndex((option) => option.value === value);
  const Container = isNavigation ? "nav" : "div";
  const containerRef = useRef<HTMLDivElement>(null);

  /* A row that scrolls fades its ends while there is more that way. */
  useScrollFade(containerRef, {
    enabled: variant === "segment" || phoneScroll,
  });

  return (
    <Container
      ref={containerRef}
      data-slot="segmented-control"
      data-tour={tour}
      data-control="segmented-control"
      data-variant={variant}
      data-size={size}
      role={isNavigation ? undefined : "group"}
      aria-label={ariaLabel}
      className={cn(
        "max-w-full items-center",
        fullWidth ? "flex w-full" : "inline-flex",
        variant === "pills"
          ? "flex-wrap gap-1.5"
          : variant === "tabs"
            ? "flex-wrap gap-2"
            : variant === "quiet-tabs"
              ? "gap-1"
              : /*
                 * The track is a light ink wash, not a surface colour, so it shows
                 * the same on the page ground, a band and a white card.
                 */
                "pale-ground bg-ink/6 no-scrollbar scroll-fade gap-0.5 overflow-x-auto rounded-full p-1",
        phoneScroll &&
          "no-scrollbar max-sm:scroll-fade -mx-(--page-gutter) w-[calc(100%+2*var(--page-gutter))] max-w-none flex-nowrap overflow-x-auto px-(--page-gutter) py-1.5 sm:mx-0 sm:w-auto sm:max-w-full sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0",
        phoneFit &&
          "max-md:flex max-md:w-full max-md:flex-nowrap max-md:gap-1.5",
        className,
      )}
    >
      {options.map((option, index) => {
        const { ariaCurrent, isActive, isDisabled, isSelected } =
          getSegmentedOptionState(option, value);
        const optionClassName = cn(
          // The pick moves at once, never fades.
          "inline-flex items-center gap-2 rounded-full whitespace-nowrap [&_svg]:size-4",
          size === "sm" && variant !== "tabs"
            ? "text-13 h-9 min-w-9 justify-center px-3 font-bold"
            : "text-13 h-9 px-4 font-bold",
          /*
           * Pills are drawn 36px tall on every screen, their tap reaching
           * 44px on phones (a row that scrolls leaves room for it).
           */
          variant === "pills" &&
            "relative max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5 max-md:after:content-['']",
          variant === "tabs" && getTabPillClassName(isActive),
          /* Drawn 36px tall on every screen; its tap reaches 44px. */
          variant === "quiet-tabs" &&
            "text-15 relative h-9 px-3.5 font-semibold after:absolute after:inset-x-0 after:-inset-y-1",
          variant === "tabs" &&
            isDisabled &&
            "hover:bg-surface hover:text-ink-2",
          variant === "pills" &&
            (isActive
              ? "border-[1.5px] border-transparent"
              : "border-lip bg-surface border-[1.5px]"),
          /*
           * With its 4px track a segment is one of the two control heights:
           * 48px like a field, or 36px (\`sm\`) like a pill, the same on
           * phones, where its tap reaches 44px.
           */
          variant === "segment" &&
            size === "md" &&
            "relative h-10 px-3.5 max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1 max-md:after:content-['']",
          variant === "segment" &&
            size === "sm" &&
            "relative h-7 max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-2 max-md:after:content-['']",
          /*
           * A segment keeps its words whole: a track too narrow for them
           * scrolls, and its options never squeeze over each other (a small
           * one's 36px minimum width would let them).
           */
          variant === "segment" && !fullWidth && !phoneFit && "shrink-0",
          iconOnly && "px-3.5 sm:px-3",
          evenWidth && "w-12 justify-center px-0",
          fullWidth && "flex-1 justify-center",
          phoneFit && "max-md:flex-auto max-md:justify-center max-md:px-2.5",
          /*
           * The pick is filled, with no band. The weight never changes, so
           * picking one doesn't shift its row.
           */
          variant !== "tabs" &&
            (isActive
              ? selectedTone === "strong"
                ? "bg-calm text-white"
                : "bg-select-soft text-select-ink"
              : "text-ink-2"),
          variant !== "tabs" &&
            !isActive &&
            !isDisabled &&
            "hover:text-ink hover:bg-hover",
          /*
           * Inside a scrolling track the ring is drawn within the option, so
           * the track's edge never cuts it.
           */
          (variant === "segment" || phoneScroll) && "focus-ring-inset",
          /* On the band its row sits on, the current one is the white pill. */
          variant === "quiet-tabs" && isActive && "bg-surface",
          isDisabled && "cursor-not-allowed opacity-45",
        );
        const content = (
          <>
            {option.dot ? (
              <span
                aria-hidden
                style={option.dot}
                className={cn(
                  "bg-game size-2.5 shrink-0 rounded-full",
                  // On the strong fill the dot keeps its colour inside a white ring.
                  isActive && selectedTone === "strong" && "ring-2 ring-white",
                )}
              />
            ) : null}
            {option.icon}
            {iconOnly ? (
              <span className="sr-only">{option.label}</span>
            ) : (
              option.label
            )}
            {option.count !== undefined ? (
              <small
                className={cn(
                  "copy-label tabular-nums",
                  isActive ? "text-current" : "text-ink-3",
                  phoneFit && "max-[380px]:hidden",
                )}
              >
                {option.count}
              </small>
            ) : null}
          </>
        );

        if (option.href !== undefined && isDisabled) {
          return (
            <span
              key={option.value}
              role="link"
              aria-disabled="true"
              className={optionClassName}
            >
              {content}
            </span>
          );
        }

        if (isDisabled && option.disabledReason) {
          return (
            <IconTip
              key={option.value}
              label={option.disabledReason}
              side="bottom"
              trigger={
                <button
                  type="button"
                  aria-disabled="true"
                  aria-pressed={false}
                  aria-label={`${option.label}, ${option.disabledReason}`}
                  className={optionClassName}
                >
                  {content}
                </button>
              }
            />
          );
        }

        if (iconOnly && option.href === undefined) {
          return (
            <IconTip
              key={option.value}
              label={option.label}
              side="bottom"
              trigger={
                <button
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isDisabled}
                  onClick={() => onValueChange?.(option.value)}
                  className={optionClassName}
                >
                  {content}
                </button>
              }
            />
          );
        }

        return option.href !== undefined ? (
          <Link
            key={option.value}
            href={option.href}
            scroll={false}
            transitionTypes={
              isTabs ? getTabChange(currentIndex, index) : undefined
            }
            aria-current={ariaCurrent}
            className={optionClassName}
          >
            {content}
          </Link>
        ) : (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            aria-current={ariaCurrent === "true" ? "true" : undefined}
            disabled={isDisabled}
            onClick={() => onValueChange?.(option.value)}
            className={optionClassName}
          >
            {content}
          </button>
        );
      })}
    </Container>
  );
};

"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  Children,
  Fragment,
  isValidElement,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { FilterBarControls } from "@/shared/components/rows/filter-bar-controls";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/utils/cn";

/* Where a control renders: on the toolbar's line, or in the sheet below 1280px. */
export type FilterToolbarPlacement = "line" | "sheet";

type FilterToolbarProps = {
  /* How many filters are set: shown on the Filters button. */
  activeCount: number;
  ariaLabel: string;
  /*
   * No card of its own, for a toolbar that already sits in a bar (a phone's
   * pinned bar): the search and the Filters button stand on that bar.
   */
  bare?: boolean;
  className?: string;
  /*
   * The order and other key controls, at the line's end from 1280px. Called
   * once per placement, so give ids from the placement.
   */
  controls?: (placement: FilterToolbarPlacement) => ReactNode;
  /* The filters, on the line after the search from 1280px. */
  filters?: (placement: FilterToolbarPlacement) => ReactNode;
  /*
   * A control that stays on the line below 1280px too, after the search
   * and the Filters button, never in the sheet: one that sets what a tap
   * does, not what shows (the Pokédex's Caught or Seen). From 1280px give
   * it to `controls` instead, at the line's end.
   */
  pinned?: ReactNode;
  /* Wraps the toolbar, such as `<form />`. */
  render?: useRender.ComponentProps<"div">["render"];
  /* The sheet's button, such as "Show 43 Plays"; "Show results" by default. */
  resultLabel?: string;
  /*
   * The one row allowed under the line, such as the type dots, from 1280px.
   * Below that it moves into the sheet.
   */
  row?: (placement: FilterToolbarPlacement) => ReactNode;
  search: ReactNode;
};

/* Each control a filter or the order renders, fragments opened up. */
const getControls = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? getControls(child.props.children)
      : [child],
  );

/*
 * One control of the line from 1280px, at its own width, with the hairline
 * before it (v3 `.vsep`). The first one's hairline parts it from the search.
 */
const ToolbarControl = ({ children }: { children: ReactNode }) => (
  <div
    data-slot="toolbar-group"
    className="before:bg-line relative hidden max-w-full min-w-0 flex-[0_1_auto] items-center gap-2 self-stretch pl-7 before:absolute before:inset-y-2 before:left-3.5 before:block before:w-px xl:flex"
  >
    {children}
  </div>
);

/*
 * The one toolbar for a list, on a single line that never wraps: the search,
 * which takes what the rest leaves (never under 176px), the filters, then
 * the order, a hairline between each. Controls that belong together (wrapped
 * in one element) share a group. It is a card (v3 `.toolbar`) whose corner
 * follows the 36px pills inside it (`FilterBarControls`): half their height
 * plus the padding. The only second row is the type dots (`row`), under the
 * card. Below 1280px (phones and tablets) the line is the search and a
 * Filters button that opens the filters, the row and the order in a sheet
 * from the bottom. On a phone the button is its icon alone, with the count
 * of filters set beside it.
 */
export const FilterToolbar = ({
  activeCount,
  ariaLabel,
  bare = false,
  className,
  controls,
  filters,
  pinned,
  render,
  resultLabel = "Show results",
  row,
  search,
}: FilterToolbarProps) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isMobile = useIsMobile();
  const hasSheet = Boolean(filters || controls || row);
  const ownProps: ComponentProps<"div"> & {
    "data-slot": string;
    "data-tour"?: string;
  } = {
    "aria-label": ariaLabel,
    "data-slot": "card",
    /* A phone shows it always. From 768px the button that folds it is pointed at. */
    "data-tour": bare ? "list-search" : undefined,
    className: cn(
      "text-ink grid min-w-0",
      !bare && "bg-surface shadow-card overflow-hidden rounded-[28px] p-2.5",
    ),
    children: (
      <FilterBarControls>
        <div className="flex min-w-0 items-center">
          <div className="flex min-w-0 flex-[1_1_100%] gap-2 sm:min-w-44 sm:flex-[1_1_148px]">
            <div className="min-w-0 flex-1 *:w-full">{search}</div>
            {/* Phones: the sheet. Only its trigger hides once the controls are on the line. */}
            {hasSheet ? (
              <OverlaySheet
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                title="Filters"
                description={ariaLabel}
                descriptionHidden
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    /*
                     * 36px like the search beside it. Phones: the icon
                     * alone, a round `icon` button (a pill with the count
                     * once filters are set); its word is still read.
                     */
                    size={isMobile && !activeCount ? "icon" : "default"}
                    className="xl:hidden"
                  >
                    <AppIcon
                      icon={appIcons.actions.filter}
                      inline={isMobile && !activeCount ? undefined : "start"}
                    />
                    <span className="max-md:sr-only">Filters</span>
                    {/* Its disc sits on the centre of the pill's round end, past the outline. */}
                    {activeCount ? (
                      <span className="bg-calm copy-mark -mr-1.75 grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-white tabular-nums max-md:-mr-0.75">
                        {activeCount}
                      </span>
                    ) : null}
                  </Button>
                }
                footer={
                  <Button type="button" onClick={() => setIsSheetOpen(false)}>
                    {resultLabel}
                  </Button>
                }
              >
                <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
                  {filters?.("sheet")}
                  {row?.("sheet")}
                  {controls?.("sheet")}
                </div>
              </OverlaySheet>
            ) : null}
            {pinned ? (
              <div className="flex shrink-0 xl:hidden">{pinned}</div>
            ) : null}
          </div>
          {[filters?.("line"), controls?.("line")]
            .flatMap(getControls)
            .map((control, index) => (
              <ToolbarControl key={index}>{control}</ToolbarControl>
            ))}
        </div>
      </FilterBarControls>
    ),
  };
  const line = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(ownProps, {}),
    render,
  });

  return (
    <div className={className}>
      {line}
      {row ? (
        <div className={cn("mt-3.5", "max-xl:hidden")}>{row("line")}</div>
      ) : null}
    </div>
  );
};

/* One labelled row in the phone sheet: the label left, its control right. */
export const FilterSheetRow = ({
  children,
  htmlFor,
  label,
}: {
  children: ReactNode;
  /* The control's id; leave it out for a control that names itself, such as a switch. */
  htmlFor?: string;
  label: string;
}) => {
  const labelClassName = "text-ink-2 copy-label";

  return (
    <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1">
      {htmlFor ? (
        <label htmlFor={htmlFor} className={labelClassName}>
          {label}
        </label>
      ) : (
        <span aria-hidden className={labelClassName}>
          {label}
        </span>
      )}
      {/* A wide switch scrolls inside the row instead of widening the sheet. */}
      <div className="flex max-w-full min-w-0 justify-end">{children}</div>
    </div>
  );
};

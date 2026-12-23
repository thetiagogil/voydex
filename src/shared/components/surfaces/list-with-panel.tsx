"use client";

import type { ReactNode } from "react";

import { useStickyPanel } from "@/shared/hooks/use-sticky-panel";
import { cn } from "@/shared/utils/cn";

/* How wide the list stands beside the panel. */
const listWidths = {
  /* The list alone, across the page, while its page shows no panel. */
  full: "",
  /*
   * Half the column less half the gap: the roster's three cards across
   * stand exactly as wide as Overview's six across (a gap of 1rem).
   */
  half: "lg:grid-cols-[calc(50%-0.5rem)_minmax(0,1fr)]",
  /* A map: it takes the room, beside a panel of a fixed width. */
  map: "lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]",
  /* A route of rows: a fixed width, the panel takes the rest. */
  route:
    "lg:grid-cols-[26rem_minmax(0,1fr)] xl:grid-cols-[30rem_minmax(0,1fr)]",
} as const;

type ListWithPanelProps = {
  /*
   * The list's own title on the wall (a `SectionHead`). It takes a row of
   * its own above the list, so the panel starts level with the list's
   * first card, not with its title.
   */
  head?: ReactNode;
  list: ReactNode;
  listWidth: keyof typeof listWidths;
  /*
   * What the list's picked item shows, from 1024px (a sheet below that);
   * null for the list alone.
   */
  panel: ReactNode;
};

/*
 * A list with a detail panel beside it (Team's roster, Story's route): one
 * layout, so every such page lines up the same way. From 1024px the panel
 * stands beside the list, its top level with the list's first card, and
 * follows the scroll (`sticky-panel` with `useStickyPanel`). Below that
 * the panel is hidden and the page opens the picked item in a sheet.
 */
export const ListWithPanel = ({
  head,
  list,
  listWidth,
  panel,
}: ListWithPanelProps) => {
  const [panelStyle, bindPanel] = useStickyPanel<HTMLDivElement>();

  return (
    <div
      data-slot="list-with-panel"
      className={cn(
        "grid items-start gap-x-6 gap-y-3 md:gap-y-4",
        listWidths[listWidth],
      )}
    >
      {head ? (
        <div
          data-slot="list-with-panel-head"
          className="min-w-0 lg:col-start-1"
        >
          {head}
        </div>
      ) : null}
      <div
        data-slot="list-with-panel-list"
        className="grid min-w-0 content-start gap-6 lg:col-start-1"
      >
        {list}
      </div>
      {panel ? (
        <div
          ref={bindPanel}
          data-slot="list-with-panel-panel"
          style={panelStyle}
          className={cn(
            "sticky-panel hidden min-w-0 lg:col-start-2 lg:block",
            /* Level with the list, under its title's row. */
            head ? "lg:row-start-2" : "lg:row-start-1",
          )}
        >
          {panel}
        </div>
      ) : null}
    </div>
  );
};

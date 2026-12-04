"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import {
  getMainlinePlayNavigationState,
  getMainlinePlayProgressViews,
  getMainlinePlayTeamViews,
} from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";
import { SegmentedControl } from "@/shared/components/segmented-control";

type PlayViewSwitchProps = {
  collectiblesAvailable: boolean;
  playId: string;
  storyTracked: boolean;
};

type ToolSlot = {
  element: HTMLDivElement | null;
  setElement: (element: HTMLDivElement | null) => void;
};

const ToolSlotContext = createContext<ToolSlot | null>(null);

/* Holds where the open view's one tool goes: the end of the switch's row. */
export const PlayViewToolProvider = ({ children }: { children: ReactNode }) => {
  const [element, setElement] = useState<HTMLDivElement | null>(null);

  return (
    <ToolSlotContext value={{ element, setElement }}>
      {children}
    </ToolSlotContext>
  );
};

/*
 * A view's one tool on a phone (Story's options), drawn at the end of the
 * switch's row instead of in a row of its own. Nothing where the row isn't
 * shown (from 768px, or a section with one view).
 */
export const PlayViewTool = ({ children }: { children: ReactNode }) => {
  const slot = useContext(ToolSlotContext);

  return slot?.element ? createPortal(children, slot.element) : null;
};

/*
 * Phones: Team and Progress each hold their views, switched at the top of
 * the page (the bottom bar has one tab for each), in the order their tabs'
 * menus list them from 768px: a quiet row of words on the band, so it takes
 * little of the screen, with room at its end for the open view's one tool
 * (`PlayViewTool`). Nothing on the other sections.
 */
export const PlayViewSwitch = ({
  collectiblesAvailable,
  playId,
  storyTracked,
}: PlayViewSwitchProps) => {
  const state = getMainlinePlayNavigationState(usePathname(), playId);
  const slot = useContext(ToolSlotContext);
  const views =
    state.activeSection === "team"
      ? getMainlinePlayTeamViews(playId)
      : state.activeSection === "progress"
        ? getMainlinePlayProgressViews(playId, {
            collectiblesAvailable,
            storyTracked,
          })
        : [];

  if (views.length < 2) {
    return null;
  }

  return (
    /*
     * On the band, edge to edge and flush under the red bar, as a Play's
     * tabs sit on its band from 768px. A page's own controls join it from
     * below (`PhonePinnedBar` `joined`), so the two read as one block.
     */
    <div className="bg-band -mx-(--page-gutter) -mt-4 flex min-w-0 items-center gap-2 px-(--page-gutter) py-2 md:hidden">
      <SegmentedControl
        ariaLabel={
          state.activeSection === "team" ? "Team views" : "Progress views"
        }
        className="min-w-0"
        options={views}
        value={
          (state.activeSection === "team"
            ? state.activeTeamView
            : state.activeProgressView) ?? ""
        }
        variant="quiet-tabs"
      />
      {/*
       * As tall as the tabs, so a tool's 44px button reaches into the
       * row's padding as the tabs' taps do, and the row keeps one height on
       * every view.
       */}
      <div
        ref={slot?.setElement}
        className="ml-auto flex h-9 shrink-0 items-center"
      />
    </div>
  );
};

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageHeadToolProvider } from "@/shared/components/page/page-head-tool";
import { Button } from "@/shared/components/ui/button";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { useListKey } from "@/shared/hooks/use-list-key";
import { cn } from "@/shared/utils/cn";
import { glideTo } from "@/shared/utils/glide";

/* How long the fold takes, so it stops clipping once it has opened. */
const FOLD_MS = 300;

/*
 * What folds: it grows open, then its contents fade in; it folds back the
 * other way. Opening moves focus to its search. Once fully open it stops
 * clipping, so a bar's shadow and focus rings show whole. Closed, its
 * contents are inert, so the keyboard skips them. The contents are placed
 * from the fold itself (`relative`), so words kept for screen readers fold
 * away with it instead of holding the page open under a closed fold.
 * `uncovers` is for a list of long folds (Story's chapters). Its contents
 * stay solid, uncovered as it grows and covered as it folds, and only the
 * part on screen moves: a fold many screens tall would otherwise rush past
 * and leave a blank card behind. They are drawn only while they show.
 */
export const FoldPanel = ({
  children,
  id,
  open,
  uncovers = false,
}: {
  children: ReactNode;
  id: string;
  open: boolean;
  uncovers?: boolean;
}) => {
  const [isSettled, setIsSettled] = useState(open);
  /* Still drawn while it folds, so there is something to see folding. */
  const [isDrawn, setIsDrawn] = useState(open);

  if (open && !isDrawn) {
    setIsDrawn(true);
  }

  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);

  /* While it moves it reaches the foot of the screen at most. */
  useLayoutEffect(() => {
    const clip = clipRef.current;

    if (!uncovers || !clip || wasOpen.current === open) {
      return;
    }

    const reach = window.innerHeight - clip.getBoundingClientRect().top;

    clip.style.maxHeight = `${Math.max(reach, 0)}px`;

    /* Folding, it keeps that height until the next opening. */
    if (!open) {
      return;
    }

    const moved = window.setTimeout(() => {
      clip.style.maxHeight = "";
    }, FOLD_MS);

    return () => window.clearTimeout(moved);
  }, [open, uncovers]);

  useEffect(() => {
    if (open && !wasOpen.current) {
      contentRef.current
        ?.querySelector<HTMLInputElement>("input")
        ?.focus({ preventScroll: true });
    }

    wasOpen.current = open;

    /* Clip again at once on closing; stop clipping once fully open. */
    const timer = window.setTimeout(
      () => setIsSettled(open),
      open ? FOLD_MS : 0,
    );

    const folded = window.setTimeout(() => setIsDrawn(open), FOLD_MS);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(folded);
    };
  }, [open]);

  /* Fully open, nothing is cut. */
  const isWhole = open && isSettled;

  return (
    <div
      id={id}
      inert={!open}
      className={cn(
        "grid grid-cols-1 transition-[grid-template-rows] duration-300 motion-reduce:transition-none",
        uncovers ? "ease-in-out" : "ease-out",
        /* Cut at the fold's own foot (halfway, its row is shorter than it is), never at its sides. */
        uncovers && !isWhole && "overflow-y-clip",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div
        ref={clipRef}
        className={cn("min-h-0", !uncovers && !isWhole && "overflow-hidden")}
      >
        <div
          ref={contentRef}
          className={cn(
            "relative",
            !uncovers &&
              "transition-opacity duration-300 ease-out motion-reduce:transition-none",
            !uncovers && (open ? "opacity-100 delay-100" : "opacity-0"),
          )}
        >
          {uncovers && !open && !isDrawn ? null : children}
        </div>
      </div>
    </div>
  );
};

/*
 * A quieter part of a page folded under a button that names it, its arrow
 * turning as it opens, such as a team's past members or a Pokémon's places
 * in its generation's other games. It starts folded. `align="center"` puts
 * the button in the middle, for extra detail under a page's whole answer.
 */
export const FoldSection = ({
  align = "start",
  children,
  className,
  id,
  label,
}: {
  align?: "center" | "start";
  children: ReactNode;
  className?: string;
  /* The panel's id, for the button that opens it. */
  id: string;
  label: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("grid", className)}>
      <Button
        type="button"
        variant="quiet"
        className={
          align === "center" ? "justify-self-center" : "justify-self-start"
        }
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
      >
        {label}
        <AppIcon
          icon={appIcons.actions.expand}
          inline="end"
          className={cn(
            "transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </Button>
      <FoldPanel id={id} open={open}>
        <div className="pt-4">{children}</div>
      </FoldPanel>
    </div>
  );
};

const foldLabel = (open: boolean) =>
  open ? "Hide search and filters" : "Show search and filters";

/* A dot on a fold's button while it is closed with a filter on. */
const FilterDot = () => (
  <span
    aria-hidden
    className="bg-calm bubble pointer-events-none absolute -top-1 -right-1 size-2.5 rounded-full"
  />
);

/*
 * The round button that folds a list's bar, as tall as the head's main
 * action beside it; the bar opens under the title. It wears the filter icon:
 * the bars' magnifier is the app's search, which finds everything. The list
 * key (`/`) opens the bar from anywhere on the page, brings it into view and
 * puts the cursor in its search. Its tip names the key while the key is on.
 */
export const FoldToggle = ({
  activeCount = 0,
  controls,
  onOpenChange,
  open,
}: {
  activeCount?: number;
  controls: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => {
  const placeRef = useRef<HTMLSpanElement>(null);
  const listKey = useListKey((event) => {
    const place = placeRef.current;

    /* Not while a sheet or dialog covers the page, or where the button hides. */
    if (
      !place?.getClientRects().length ||
      place.closest('[inert], [aria-hidden="true"]')
    ) {
      return;
    }

    event.preventDefault();
    glideTo(place, { block: "nearest" });

    /* Opening moves focus to the search by itself (`FoldPanel`). */
    if (open) {
      document
        .getElementById(controls)
        ?.querySelector<HTMLInputElement>("input")
        ?.focus({ preventScroll: true });
    } else {
      onOpenChange(true);
    }
  });

  return (
    <span
      ref={placeRef}
      /* Clear of the app's bar above, with room for the search bar below. */
      className="relative shrink-0 scroll-mt-[calc(var(--bar-h)+1.5rem)] scroll-mb-40"
    >
      <IconTip
        keys={open ? undefined : listKey?.keys}
        label={open ? "Hide search and filter" : "Search and filter"}
        side="bottom"
        trigger={
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-expanded={open}
            aria-controls={controls}
            aria-keyshortcuts={open ? undefined : listKey?.shortcut}
            aria-label={foldLabel(open)}
            data-tour="list-search"
            onClick={() => onOpenChange(!open)}
          >
            <AppIcon
              icon={open ? appIcons.actions.close : appIcons.actions.filter}
            />
          </Button>
        }
      />
      {!open && activeCount ? <FilterDot /> : null}
    </span>
  );
};

const FoldsOpenContext = createContext(false);

/*
 * Your Search and filters setting for every list inside: Always open
 * (`open`) starts each fold open; Folded, or no one signed in, leaves them
 * to `useFold`'s own start.
 */
export const FoldsOpenProvider = ({
  children,
  open,
}: {
  children: ReactNode;
  open: boolean;
}) => (
  <FoldsOpenContext.Provider value={open}>{children}</FoldsOpenContext.Provider>
);

/*
 * A list's folding search and filter bar: whether it is open and the panel's
 * id for its button. Starts open while a search or filter is on, or on every
 * list when your Search and filters setting is Always open; its button still
 * folds it for that visit.
 */
export const useFold = ({ defaultOpen = false }: { defaultOpen?: boolean }) => {
  const foldsOpen = useContext(FoldsOpenContext);
  const [open, setOpen] = useState(defaultOpen || foldsOpen);
  const [seenFoldsOpen, setSeenFoldsOpen] = useState(foldsOpen);
  const panelId = useId();

  /* The setting can arrive after the list draws (it's read from the device). */
  if (foldsOpen !== seenFoldsOpen) {
    setSeenFoldsOpen(foldsOpen);

    if (foldsOpen) setOpen(true);
  }

  return { open, panelId, setOpen };
};

/*
 * A page head with the fold's button in its action row, just before the
 * head's own main action (New Play, New Plan).
 */
export const FoldHead = ({
  children,
  toggle,
}: {
  children: ReactNode;
  toggle: ReactNode;
}) => <PageHeadToolProvider tool={toggle}>{children}</PageHeadToolProvider>;

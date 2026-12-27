"use client";

import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { setAppSearchOpen } from "@/shared/hooks/use-app-search";
import { cn } from "@/shared/utils/cn";

/*
 * The page's name as the phone's title bar shows it, so a page head that
 * says the same thing steps out of sight on phones instead of saying it
 * twice (`PageHeader`). Null where the bar shows the V and the name.
 */
const PhoneBarTitleContext = createContext<string | null>(null);

export const PhoneBarTitleProvider = PhoneBarTitleContext.Provider;

export const usePhoneBarTitle = () => useContext(PhoneBarTitleContext);

/*
 * A control on the red bar: a white icon, drawn 36px like every button with
 * its tap reaching 44px, a soft white wash under the finger (`Button`
 * `bar`). One look for the back arrow, the search, a gear and a page's + or
 * Save: a link is `PhoneBarLink`, an action `PhoneBarButton`.
 */
type PhoneBarIcon = ComponentProps<typeof AppIcon>["icon"];

export const PhoneBarLink = ({
  icon,
  label,
  ...props
}: Omit<
  ComponentProps<typeof ButtonLink>,
  "aria-label" | "children" | "size" | "variant"
> & {
  icon: PhoneBarIcon;
  label: string;
}) => (
  <ButtonLink variant="bar" size="icon" aria-label={label} {...props}>
    <AppIcon icon={icon} size="lg" />
  </ButtonLink>
);

export const PhoneBarButton = ({
  busy = false,
  icon,
  label,
  ...props
}: Omit<
  ComponentProps<typeof Button>,
  "aria-label" | "children" | "size" | "variant"
> & {
  /* Shows a spinner in the icon's place while it works. */
  busy?: boolean;
  icon: PhoneBarIcon;
  label: string;
}) => (
  <Button type="button" variant="bar" size="icon" aria-label={label} {...props}>
    {busy ? <Spinner className="size-5" /> : <AppIcon icon={icon} size="lg" />}
  </Button>
);

/*
 * The app's search on the red bar: the magnifier that opens the panel that
 * finds everything, on every page's bar and a Play's.
 */
export const PhoneBarSearch = () => (
  <PhoneBarButton
    icon={appIcons.actions.search}
    label="Search"
    aria-haspopup="dialog"
    onClick={() => setAppSearchOpen(true)}
  />
);

/*
 * The bar's title as a control: the page's name (with a picture before it,
 * such as a Play's cover) that opens the page's own head under the bar.
 * Drawn 36px like every button, its tap reaching 44px.
 */
export const PhoneBarTitleButton = ({
  children,
  className,
  ...props
}: Omit<ComponentProps<"button">, "type">) => (
  <button
    type="button"
    className={cn(
      "focus-ring relative flex h-9 max-w-full min-w-0 items-center gap-2 rounded-full pr-2 pl-1 transition-colors after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] hover:bg-(--bar-hover)",
      className,
    )}
    {...props}
  >
    {children}
  </button>
);

type PhoneBarToolSlot = {
  element: HTMLDivElement | null;
  setElement: (element: HTMLDivElement | null) => void;
};

const PhoneBarToolSlotContext = createContext<PhoneBarToolSlot | null>(null);

/*
 * Holds where a page's own tools go on the app's title bar (its end), for a
 * bar the frame draws and a page fills: New Play on Plays.
 */
export const PhoneBarToolsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [element, setElement] = useState<HTMLDivElement | null>(null);

  return (
    <PhoneBarToolSlotContext value={{ element, setElement }}>
      {children}
    </PhoneBarToolSlotContext>
  );
};

/* The end of the frame's title bar, which the open page's tools fill. */
export const PhoneBarToolSlot = () => {
  const slot = useContext(PhoneBarToolSlotContext);

  /* Empty, it takes no room, so what sits before it reaches the bar's end. */
  return (
    <div ref={slot?.setElement} className="flex items-center empty:hidden" />
  );
};

/*
 * A page's few tools on the phone's title bar, each a 44px round tap with a
 * white icon (`PhoneBarLink`, `PhoneBarButton`). Nothing where the
 * bar isn't shown (from 768px).
 */
export const PhoneBarTools = ({ children }: { children: ReactNode }) => {
  const slot = useContext(PhoneBarToolSlotContext);

  return slot?.element ? createPortal(children, slot.element) : null;
};

type PhoneTitleBarProps = {
  /* Where the back arrow leads; no arrow without it. */
  back?: { href: string; label: string };
  /* The page's name, or what stands for it (the V and the name, a Play). */
  title: ReactNode;
  /* The page's own tools at the bar's end: a search, a gear. */
  trailing?: ReactNode;
  /*
   * Placement only, for a bar drawn inside a page's column (a Play's), which
   * runs it edge to edge.
   */
  className?: string;
};

/*
 * Phones (below 768px): the red bar is the page's title. It stays at the top
 * while the page scrolls under it: a back arrow where the page has a way
 * back, the page's name, and its few tools at the end. From 768px the bar
 * with the sections takes its place.
 */
export const PhoneTitleBar = ({
  back,
  className,
  title,
  trailing,
}: PhoneTitleBarProps) => (
  <header
    data-phone-title-bar
    className={cn(
      "bg-band-deep sticky top-0 z-40 w-full shrink-0 pt-[env(safe-area-inset-top)] text-white [--bar-brand:var(--surface)] [--bar-hover:rgb(255_255_255/0.18)] [--focus:var(--surface)] md:hidden",
      className,
    )}
  >
    <div className="page-column flex h-(--bar-h) items-center gap-1">
      {back ? (
        <PhoneBarLink
          href={back.href}
          icon={appIcons.actions.back}
          label={back.label}
          /* The icon stays on the column's edge; its reach goes past it. */
          className="-ml-1.5"
        />
      ) : null}
      <div className="flex min-w-0 flex-1 items-center">{title}</div>
      {trailing ? (
        /*
         * 12px apart, so each one's 44px reach stays its own and never
         * covers the next one's.
         */
        <div className="-mr-1.5 flex shrink-0 items-center gap-3">
          {trailing}
        </div>
      ) : null}
    </div>
  </header>
);

/* The page's name on the bar: Baloo 2, one line. */
export const PhoneBarTitle = ({ children }: { children: ReactNode }) => (
  <p className="title-card descender-room min-w-0 truncate">{children}</p>
);

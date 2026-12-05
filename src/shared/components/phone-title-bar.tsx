"use client";

import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Link } from "@/shared/components/link";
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
 * A control on the red bar: a 44px round tap with a white icon, a soft
 * white wash under the finger. One look for the back arrow, a search and a
 * gear.
 */
export const phoneBarButtonClassName =
  "focus-ring grid size-11 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-(--bar-hover) active:bg-(--bar-hover)";

export const PhoneBarLink = ({
  className,
  icon,
  label,
  ...props
}: Omit<ComponentProps<typeof Link>, "aria-label" | "children"> & {
  icon: ComponentProps<typeof AppIcon>["icon"];
  label: string;
}) => (
  <Link
    aria-label={label}
    className={cn(phoneBarButtonClassName, className)}
    {...props}
  >
    <AppIcon icon={icon} size="lg" />
  </Link>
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

  return <div ref={slot?.setElement} className="flex items-center" />;
};

/*
 * A page's few tools on the phone's title bar, each a 44px round tap with a
 * white icon (`PhoneBarLink`, `phoneBarButtonClassName`). Nothing where the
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
          className="-ml-2.5"
        />
      ) : null}
      <div className="flex min-w-0 flex-1 items-center">{title}</div>
      {trailing ? (
        <div className="-mr-2.5 flex shrink-0 items-center">{trailing}</div>
      ) : null}
    </div>
  </header>
);

/* The page's name on the bar: Baloo 2, one line. */
export const PhoneBarTitle = ({ children }: { children: ReactNode }) => (
  <p className="title-card descender-room min-w-0 truncate">{children}</p>
);

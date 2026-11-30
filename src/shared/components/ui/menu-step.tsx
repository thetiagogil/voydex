"use client";

import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowLeftIcon } from "lucide-react";

import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/utils/cn";

/*
 * One sheet at a time on phones. A picker opened inside a sheet or a dialog
 * doesn't open a second sheet over it: it opens inside it, as the sheet's
 * next step, with a back arrow that returns to where it was. The overlay
 * gives its pickers the place to open (`OverlayStepHost`); from 768px a
 * picker floats beside its trigger as everywhere else.
 */
const OverlayStepHostContext = createContext<HTMLElement | null>(null);

export const OverlayStepHostProvider = OverlayStepHostContext.Provider;

/* Where the picker opens as a step, or null where it opens on its own. */
export const useMenuStepHost = () => {
  const host = useContext(OverlayStepHostContext);
  const isPhone = useIsMobile();

  return isPhone ? host : null;
};

/*
 * The layer over a sheet's whole inside that its pickers open in: it holds
 * nothing until one does, and takes taps only then.
 */
export const overlayStepHostClassName =
  "pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit] md:hidden";

/* A picker's way to close itself, for the step's back arrow. */
type CloseAction = { close: () => void };

const MenuCloseContext = createContext<RefObject<CloseAction | null> | null>(
  null,
);

/*
 * The picker's root makes its close action, so its step can go back. A
 * caller's own `actionsRef` is kept.
 */
export const useMenuCloseRef = <TActions extends CloseAction>(
  callerRef?: RefObject<TActions | null>,
) => {
  const ownRef = useRef<TActions | null>(null);

  return callerRef ?? ownRef;
};

export const MenuCloseProvider = ({
  children,
  closeRef,
}: {
  children: ReactNode;
  closeRef: RefObject<CloseAction | null>;
}) => <MenuCloseContext value={closeRef}>{children}</MenuCloseContext>;

/* The step's head: the back arrow and, when given, what is being picked. */
export const MenuStepHead = ({ title }: { title?: ReactNode }) => {
  const closeRef = useContext(MenuCloseContext);

  return (
    <div className="flex shrink-0 items-center gap-1 pb-1.5">
      <button
        type="button"
        aria-label="Back"
        onClick={() => closeRef?.current?.close()}
        className="focus-ring text-ink-2 hover:bg-hover hover:text-ink grid size-11 shrink-0 place-items-center rounded-full transition-colors"
      >
        <ArrowLeftIcon aria-hidden className="size-5" />
      </button>
      {title ? (
        <p className={cn("copy-strong min-w-0 truncate")}>{title}</p>
      ) : null}
    </div>
  );
};

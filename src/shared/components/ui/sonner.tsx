"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useIsMobile } from "@/shared/hooks/use-mobile";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { buttonVariants } from "@/shared/components/ui/button";
import { menuSurfaceClassName } from "@/shared/components/ui/menu-surface";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

/*
 * A toast floats, so it is the white panel of everything that floats (a
 * menu's surface: white, a thin line, the float shadow), 48px tall like a
 * toolbar's row. Its icon alone carries the status colour. Its buttons are
 * the app's own: the action is the quiet outlined button (most are Undo,
 * never the page's main action, so never red) and the way out is bare words
 * inside the toast's own outline. A button is 36px in a 48px pill, 6px in,
 * so its round end follows the toast's: the toast keeps 12px above and
 * under its words (two lines stay clear of its corners) and a button
 * reaches 6px into that room.
 *
 * They sit bottom right on wide screens, out of the content's way,
 * and bottom centre on phones, in thumb's reach. They slide in quietly;
 * toasts never bounce. Where the shell has a bottom bar, it sets
 * `--toast-bottom` so toasts sit above it. Up to 600px Sonner draws its list
 * a gutter in from the left but the screen's full width, and sizes each toast
 * to fit between the gutters, so there a toast sits at the list's start,
 * not centred in it (which pushed it against the right edge).
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const isMobile = useIsMobile();

  return (
    <Sonner
      theme="light"
      position={isMobile ? "bottom-center" : "bottom-right"}
      /* A run of marks stays readable: toasts stack open, three at a time. */
      expand
      visibleToasts={3}
      offset={{ bottom: "var(--toast-bottom, 24px)" }}
      mobileOffset={{ bottom: "var(--toast-bottom, 18px)" }}
      icons={{
        success: <AppIcon icon={appIcons.status.active} className="text-ok" />,
        info: <AppIcon icon={appIcons.status.info} className="text-calm-ink" />,
        warning: (
          <AppIcon icon={appIcons.status.warning} className="text-warn-ink" />
        ),
        error: <AppIcon icon={appIcons.status.error} className="text-danger" />,
        loading: <Spinner className="text-progress" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            menuSurfaceClassName,
            "copy-body flex min-h-12 w-fit max-w-full items-center gap-3 px-4.5 py-3 font-sans has-data-button:pr-1.5 max-md:inset-x-0 max-md:min-[601px]:mx-auto md:right-0 md:ml-auto",
          ),
          /* Its words take the room, so a button ends the toast on any width. */
          content: "flex min-w-0 grow flex-col gap-0.5",
          title: "text-ink",
          description: "copy-meta text-ink-2",
          /* `relative`: Sonner centres a loading mark in its nearest box. */
          icon: "relative flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
          actionButton: cn(buttonVariants({ variant: "secondary" }), "-my-1.5"),
          cancelButton: cn(buttonVariants({ variant: "ghost" }), "-my-1.5"),
          closeButton: "hidden",
        },
      }}
      {...props}
    />
  );
};

/*
 * For a toast with two actions (Not now, Try again). From 768px it may grow
 * past the usual width, up to 26rem (416px), so its words sit on one line
 * beside the actions. Below that the words take the whole first line and the
 * actions share the line under them, lined up with the words, instead of
 * squeezing the words into a narrow column.
 */
const twoActionToast = {
  classNames: {
    /*
     * Each takes half the row, which starts where the words start; Not now
     * gets a quiet fill there, so the two read as a pair of buttons.
     */
    actionButton: "max-md:my-0 max-md:flex-1",
    cancelButton:
      "max-md:bg-surface-2 max-md:hover:bg-hover max-md:my-0 max-md:ml-7 max-md:flex-1",
    content: "max-md:basis-[calc(100%-1.75rem)]",
    /* Even sides, so the row ends as far in as the icon starts. */
    toast:
      "max-md:flex-wrap max-md:gap-y-2 max-md:has-data-button:pr-4.5 md:w-max md:max-w-104",
  },
};

export { Toaster, twoActionToast };

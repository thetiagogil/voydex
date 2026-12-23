"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import {
  getShowTips,
  setShowTips,
  toggleShowTips,
  useShowTips,
} from "@/shared/hooks/use-show-tips";
import {
  findTipMarks,
  findToastHoles,
  getTipSelector,
  type TipMark,
} from "@/features/app-shell/utils/tip-marks";

const toastId = "show-tips";

/* Something that takes Escape for itself before the lights go back up. */
const openLayerSelector =
  '[data-slot="tooltip-content"], [data-slot="popover-content"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

/* What dims the page when it opens: the lights go on top of it. */
const modalSelector =
  '[data-slot$="dialog-overlay"], [data-slot$="sheet-overlay"]';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches("input, textarea, select, [role='combobox']"));

const holdsModal = (node: Node) =>
  node instanceof Element &&
  (node.matches(modalSelector) || node.querySelector(modalSelector) !== null);

/*
 * The dim over the page, with a hole and a gold ring for each thing with a
 * tip. It takes no presses or hovers, so the page works as it always does:
 * hover or tap a lit thing and its own tip opens above the dim.
 */
const TipLights = () => {
  const maskId = useId();
  const [host] = useState(() => {
    const element = document.createElement("div");

    element.setAttribute("aria-hidden", "true");
    element.setAttribute("data-show-tips", "");
    element.className = "pointer-events-none fixed inset-0 z-50";

    return element;
  });
  const [lit, setLit] = useState<{
    marks: TipMark[];
    toasts: TipMark[];
  } | null>(null);
  const [canHover] = useState(
    () => !window.matchMedia("(hover: none)").matches,
  );

  useEffect(() => {
    const selector = getTipSelector(canHover);
    let frame = 0;
    let lastKey = "";

    const measure = () => {
      frame = 0;

      const next = {
        marks: findTipMarks(selector),
        toasts: findToastHoles(),
      };
      const key = JSON.stringify(next);

      if (key === lastKey) return;

      lastKey = key;
      setLit(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new MutationObserver((records) => {
      const outside = records.filter((record) => !host.contains(record.target));

      if (outside.length === 0) return;

      /* A sheet or dialog opened over the lights: they move back on top. */
      if (
        outside.some((record) => Array.from(record.addedNodes).some(holdsModal))
      ) {
        document.body.append(host);
      }

      schedule();
    });
    /* Whatever can move a lit thing without changing the page. */
    const events = ["scroll", "load", "transitionend", "animationend"];

    document.body.append(host);
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    });
    for (const event of events) {
      document.addEventListener(event, schedule, true);
    }
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const event of events) {
        document.removeEventListener(event, schedule, true);
      }
      window.removeEventListener("resize", schedule);
      host.remove();
    };
  }, [canHover, host]);

  const found = lit === null ? null : lit.marks.length > 0;

  useEffect(() => {
    if (found === null) return;

    toast("Showing tips", {
      action: { label: "Done", onClick: () => setShowTips(false) },
      description: found
        ? `${canHover ? "Hover" : "Tap"} what is lit to read more`
        : "Nothing lit here. Try another page",
      dismissible: false,
      duration: Infinity,
      id: toastId,
    });
  }, [canHover, found]);

  return createPortal(
    <svg className="size-full">
      <mask id={maskId}>
        <rect width="100%" height="100%" fill="#fff" />
        {[...(lit?.marks ?? []), ...(lit?.toasts ?? [])].map(
          ({ height, radius, width, x, y }, index) => (
            <rect
              key={index}
              x={x}
              y={y}
              width={width}
              height={height}
              rx={radius}
              fill="#000"
            />
          ),
        )}
      </mask>
      <rect
        width="100%"
        height="100%"
        fill="var(--scrim)"
        mask={`url(#${maskId})`}
      />
      {lit?.marks.map(({ height, radius, width, x, y }, index) => (
        <rect
          key={index}
          data-tip-mark=""
          x={x}
          y={y}
          width={width}
          height={height}
          rx={radius}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={2.5}
        />
      ))}
    </svg>,
    host,
  );
};

/*
 * "Show tips", for the whole app: the account menu (a row on You on phones)
 * or the ? key switches it on, and Done or Escape off.
 */
export const ShowTipsLayer = () => {
  const on = useShowTips();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === "?" && !isTyping(event.target)) {
        toggleShowTips();
      } else if (
        event.key === "Escape" &&
        getShowTips() &&
        !document.querySelector(openLayerSelector)
      ) {
        setShowTips(false);
      }
    };

    /* On the way down, while an open tip or sheet is still there to see. */
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  useEffect(() => {
    if (!on) toast.dismiss(toastId);
  }, [on]);

  /* Leaving the app (Log in, the front page) puts the lights back up. */
  useEffect(() => () => setShowTips(false), []);

  return on ? <TipLights /> : null;
};

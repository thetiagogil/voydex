"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { TourStep } from "@/features/app-shell/utils/tour-parts";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from "@/shared/components/ui/popover";

/* Room left between what a step points at and its ring. */
const ringRoom = 4;
/* What a bar at the top or bottom of the screen can cover. */
const barRoom = 80;

type Box = {
  height: number;
  left: number;
  radius: string;
  top: number;
  width: number;
};

/* Where the pointed element is, followed as the page scrolls or resizes. */
const useBox = (element: Element) => {
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const measure = () => {
      const { height, left, top, width } = element.getBoundingClientRect();

      setBox({
        height: height + 2 * ringRoom,
        left: left - ringRoom,
        radius: getComputedStyle(element).borderRadius,
        top: top - ringRoom,
        width: width + 2 * ringRoom,
      });
    };
    /* Off the screen, or under the bar that stays at its top or bottom. */
    const bringIntoView = () => {
      const { bottom, top } = element.getBoundingClientRect();

      if (top < barRoom || bottom > window.innerHeight - barRoom) {
        element.scrollIntoView({ block: "center" });
      }
    };
    /* A turned or resized screen can leave it off the screen again. */
    const follow = () => {
      bringIntoView();
      measure();
    };
    const observer = new ResizeObserver(measure);

    follow();
    observer.observe(element);
    observer.observe(document.body);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", measure, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", measure, true);
    };
  }, [element]);

  return box;
};

/*
 * One step of the tour: the page dims round what it is about, with a gold
 * ring, and a small card beside it says what it is for.
 */
export const TourPointer = ({
  count,
  element,
  index,
  onClose,
  onNext,
  onSkip,
  step,
}: {
  count: number;
  element: Element;
  index: number;
  /* Escape: this part is done, the rest still come. */
  onClose: () => void;
  onNext: () => void;
  /* No more of the tour. */
  onSkip: () => void;
  step: TourStep;
}) => {
  const box = useBox(element);
  /* Enter goes on. It never ends the tour. */
  const nextRef = useRef<HTMLButtonElement>(null);
  const isLast = index === count - 1;
  const progress = count > 1 ? `${index + 1} of ${count}` : null;

  if (!box) return null;

  return (
    <>
      {createPortal(
        <div aria-hidden className="fixed inset-0 z-45 overflow-hidden">
          <div
            data-tour-ring
            className="outline-gold fixed shadow-[0_0_0_200vmax_var(--scrim)] outline-3"
            style={{
              borderRadius: box.radius === "0px" ? "14px" : box.radius,
              height: box.height,
              left: box.left,
              top: box.top,
              width: box.width,
            }}
          />
        </div>,
        document.body,
      )}
      <Popover
        open
        modal
        onOpenChange={(open, details) => {
          if (!open && details.reason === "escape-key") onClose();
        }}
      >
        <PopoverContent
          /* A new card for each step, so it is read out and takes the focus. */
          key={step.target}
          anchor={element}
          side="bottom"
          sideOffset={ringRoom + 10}
          collisionPadding={12}
          data-tour-card
          initialFocus={nextRef}
          className="w-72 gap-2 p-4"
        >
          <PopoverTitle>{step.title}</PopoverTitle>
          <PopoverDescription>
            {step.text}
            {/* Read out with the note: the focus goes straight to Next. */}
            {progress ? <span className="sr-only"> {progress}.</span> : null}
          </PopoverDescription>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p aria-hidden className="text-ink-3 copy-meta">
              {progress}
            </p>
            <div className="flex gap-2">
              <PopoverClose
                render={<Button type="button" variant="quiet" />}
                onClick={onSkip}
              >
                Skip tour
              </PopoverClose>
              <Button ref={nextRef} type="button" onClick={onNext}>
                {isLast ? "Done" : "Next"}
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
};

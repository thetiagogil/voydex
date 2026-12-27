"use client";

import {
  type ComponentProps,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

import { usePathname, useRouter } from "next/navigation";

import { appRoutes } from "@/config/routes";
import {
  endTour,
  markTourPartSeen,
  parseTourNote,
  readTourNote,
  startTour,
  subscribeTour,
} from "@/config/tour";
import {
  findTourElement,
  isPageBusy,
} from "@/features/app-shell/client/tour-elements";
import { TourOffer } from "@/features/app-shell/components/tour/tour-offer";
import { TourPointer } from "@/features/app-shell/components/tour/tour-pointer";
import { createSettle } from "@/features/app-shell/utils/settle";
import {
  findTourPart,
  type TourPart,
  type TourStep,
} from "@/features/app-shell/utils/tour-parts";

const lookEvery = 250;
/* The page settles (loads, slides in) before the first card shows. */
const settle = 600;

/*
 * What `look` finds, once it has found it for as long as a page takes to
 * settle (loads, slides in). Null until then.
 */
const useSettled = <T,>(look: () => T | null, keyOf: (found: T) => string) => {
  const [settled, setSettled] = useState<T | null>(null);

  useEffect(() => {
    const whenSettled = createSettle(settle, keyOf);
    const timer = window.setInterval(() => {
      const found = whenSettled(look(), Date.now());

      if (found === null) return;

      window.clearInterval(timer);
      setSettled(() => found);
    }, lookEvery);

    return () => window.clearInterval(timer);
  }, [keyOf, look]);

  return settled;
};

const lookForQuiet = () => (isPageBusy() ? null : true);
const quietKey = () => "quiet";
const stepsKey = (steps: readonly TourStep[]) =>
  steps.map((step) => step.target).join(" ");

/*
 * The question waits until nothing else is open: Start a Play on the front
 * page brings New Play with it, and one dialog is enough.
 */
const TourOfferWhenQuiet = (props: ComponentProps<typeof TourOffer>) =>
  useSettled(lookForQuiet, quietKey) ? <TourOffer {...props} /> : null;

/* One part of the tour, a step at a time. */
const TourPartRun = ({ part }: { part: TourPart }) => {
  /* The part's steps that this screen has, while nothing else is open. */
  const lookForSteps = useCallback(() => {
    const found = isPageBusy()
      ? []
      : part.steps.filter((step) => findTourElement(step));

    return found.length ? found : null;
  }, [part]);
  const steps = useSettled(lookForSteps, stepsKey);
  const [index, setIndex] = useState(0);
  const [element, setElement] = useState<Element | null>(null);
  const step = steps?.[index];

  const isLast = index === (steps?.length ?? 0) - 1;

  /*
   * The step's element, looked for as long as its card is open: a page can
   * draw it anew, and a phone and a computer draw different bars. One that
   * went for good, such as the download's ring once it is done, takes its
   * step with it.
   */
  useEffect(() => {
    if (!step) return;

    let goneSince = 0;
    const find = () => {
      const found = findTourElement(step);

      setElement(found);

      if (found) {
        goneSince = 0;
        return;
      }

      goneSince ||= Date.now();

      if (Date.now() - goneSince < settle) return;
      if (isLast) markTourPartSeen(part.key);
      else setIndex((current) => current + 1);

      goneSince = 0;
    };

    find();
    const timer = window.setInterval(find, lookEvery);

    return () => window.clearInterval(timer);
  }, [isLast, part.key, step]);

  if (!steps || !step || !element) return null;

  const done = () => markTourPartSeen(part.key);

  return (
    <TourPointer
      count={steps.length}
      element={element}
      index={index}
      onClose={done}
      onNext={() => {
        if (isLast) done();
        else setIndex(index + 1);
      }}
      onSkip={endTour}
      step={step}
    />
  );
};

/*
 * The first tour: asked about once, then a short part for each place the
 * first time you get there. What it points at is found by name
 * (`tourTarget`), so a button that moves keeps its step.
 */
export const AppTour = () => {
  const pathname = usePathname();
  const router = useRouter();
  const tour = parseTourNote(
    useSyncExternalStore(subscribeTour, readTourNote, () => null),
  );

  if (tour?.status === "offered") {
    return (
      <TourOfferWhenQuiet
        onDecline={endTour}
        onTake={() => {
          startTour();

          /* A page with nothing to show starts the tour on Home. */
          if (!findTourPart(pathname, [])) router.push(appRoutes.mainline);
        }}
      />
    );
  }

  const part = tour?.status === "on" ? findTourPart(pathname, tour.seen) : null;

  return part ? <TourPartRun key={part.key} part={part} /> : null;
};

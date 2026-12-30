"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Carousel } from "@/shared/components/surfaces/carousel";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { cn } from "@/shared/utils/cn";
import { getScrollBehavior, isMotionReduced } from "@/shared/utils/motion";

export type FrontPlay = {
  card: ReactNode;
  partner: ReactNode;
  slug: string;
};

export type FrontCover = { cover: ReactNode; name: string; slug: string };

/* How long each game stays before the next one's turn. */
const TURN_MS = 5000;

/* How long the Play on show takes to fade out. Its classes say the same. */
const FADE_MS = 200;

/*
 * The front page's example Play over the shelf of every game, joined: the
 * Play goes from game to game (`turns`) and the shelf glides along, its
 * cover lit, for one round, then rests on the first. A pointer on either
 * one holds it. Picking a cover, scrolling the shelf or reaching it with the
 * keyboard ends the turns, so nothing moves under someone who is looking
 * around. With reduced motion there are no turns, and a picked game still
 * shows.
 *
 * The shelf is a horizontal listbox, as the game picker's: one tab stop,
 * the arrow keys (and Home, End) move between covers, Enter or Space picks.
 */
export const FrontPlays = ({
  covers,
  plays,
  turns,
}: {
  covers: FrontCover[];
  plays: FrontPlay[];
  /* The games that take a turn, in order. The first one opens the page. */
  turns: string[];
}) => {
  const [chosen, setChosen] = useState(turns[0]);
  const [shown, setShown] = useState(turns[0]);
  const [isLeaving, setIsLeaving] = useState(false);
  /* The Play the page opens with is drawn at once, only later ones fade in. */
  const [hasTurned, setHasTurned] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [isLed, setIsLed] = useState(false);
  const nextRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const isHeld = useRef(false);

  const tabStop = focused ?? chosen;
  const play = plays.find(({ slug }) => slug === shown);
  const next =
    chosen === shown ? undefined : plays.find(({ slug }) => slug === chosen);

  const getCover = (slug: string) =>
    shelfRef.current?.querySelector<HTMLElement>(`[data-game="${slug}"]`);

  const glideTo = useCallback((slug: string) => {
    const shelf = shelfRef.current;
    const cover = getCover(slug);

    if (!shelf || !cover) return;

    shelf.scrollTo({
      behavior: getScrollBehavior(),
      left: cover.offsetLeft - (shelf.clientWidth - cover.offsetWidth) / 2,
    });
  }, []);

  /* Once the next Play's pictures are in, the one on show fades out for it. */
  useEffect(() => {
    if (chosen === shown) return;

    let isCurrent = true;
    let fade: ReturnType<typeof setTimeout>;
    const pictures = nextRef.current?.querySelectorAll("img") ?? [];
    /* A picture that can't load doesn't hold the Play back. */
    const loaded = Array.from(pictures, (picture) =>
      picture.decode().catch(() => undefined),
    );

    void Promise.all(loaded).then(() => {
      if (!isCurrent) return;

      setIsLeaving(true);
      fade = setTimeout(() => {
        setShown(chosen);
        setHasTurned(true);
        setIsLeaving(false);
      }, FADE_MS);
    });

    return () => {
      isCurrent = false;
      clearTimeout(fade);
      setIsLeaving(false);
    };
  }, [chosen, shown]);

  useEffect(() => {
    if (isLed) return;

    const timer = setInterval(() => {
      const isOnScreen = shelfRef.current?.checkVisibility() ?? false;

      if (isHeld.current || document.hidden || !isOnScreen) return;
      if (isMotionReduced()) return;

      const following = turns[(turns.indexOf(chosen) + 1) % turns.length];

      setChosen(following);
      glideTo(following);

      /* Back where it began, it has made its point and rests. */
      if (following === turns[0]) setIsLed(true);
    }, TURN_MS);

    return () => clearInterval(timer);
  }, [chosen, glideTo, isLed, turns]);

  const lead = () => setIsLed(true);
  const hold = () => {
    isHeld.current = true;
  };
  const release = () => {
    isHeld.current = false;
  };

  const pick = (slug: string) => {
    lead();
    setFocused(slug);
    setChosen(slug);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = covers.findIndex(({ slug }) => slug === tabStop);
    const targets: Record<string, number> = {
      ArrowLeft: Math.max(index - 1, 0),
      ArrowRight: Math.min(index + 1, covers.length - 1),
      End: covers.length - 1,
      Home: 0,
    };

    if (event.key in targets) {
      const { slug } = covers[targets[event.key]];

      event.preventDefault();
      setFocused(slug);
      getCover(slug)?.focus({ preventScroll: true });
      glideTo(slug);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(tabStop);
    }
  };

  return (
    <>
      {/*
       * The partner grows with the window, up to the tablet's size, and
       * stands clear of the words above it. From lg the Play keeps its room
       * inside its own box, so the page centres the two as one.
       */}
      <div
        onPointerEnter={hold}
        onPointerLeave={release}
        className="front-fit relative [--partner-rise:calc(var(--partner-size)*0.85)] [--partner-size:clamp(7rem,min(28vw,25svh),13rem)] sm:[--partner-rise:calc(var(--partner-size)*0.7)] lg:w-xl lg:pt-(--partner-rise)"
      >
        <div
          key={`${shown} partner`}
          className={cn(
            "absolute -top-(--partner-rise) right-2 z-1 transition-[opacity,translate] duration-200 sm:right-3 lg:top-0",
            hasTurned &&
              "starting:opacity-0 motion-safe:starting:translate-y-6",
            isLeaving && "opacity-0 motion-safe:translate-y-6",
          )}
        >
          {play?.partner}
        </div>
        {/* The card stays put, only what it holds changes. */}
        <div
          key={`${shown} card`}
          className={cn(
            "[&_[data-slot=card]>*]:transition-opacity [&_[data-slot=card]>*]:duration-200",
            hasTurned && "[&_[data-slot=card]>*]:starting:opacity-0",
            isLeaving && "[&_[data-slot=card]>*]:opacity-0",
          )}
        >
          {play?.card}
        </div>
        {/* The next Play waits out of sight while its pictures load. */}
        <div ref={nextRef} hidden>
          {next?.partner}
          {next?.card}
        </div>
      </div>
      <div
        data-front-shelf
        onPointerEnter={hold}
        onPointerLeave={release}
        className="group/shelf lg:front-grow absolute inset-x-0 bottom-2 max-sm:hidden lg:static lg:col-span-2 lg:mt-1 lg:min-w-0"
      >
        <Carousel
          ref={shelfRef}
          role="listbox"
          aria-label="See an example Play of each game"
          aria-orientation="horizontal"
          density="flush"
          earlierLabel="Earlier games"
          laterLabel="Later games"
          fadeEdges
          initialEdges={{ canScrollEnd: true, canScrollStart: false }}
          onKeyDown={onKeyDown}
          onPage={lead}
          onTouchMove={lead}
          onWheel={(event) => {
            /* Sideways only: a page scrolled past the shelf isn't a hand on it. */
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) lead();
          }}
        >
          {covers.map(({ cover, name, slug }) => {
            const isLit = slug === chosen;

            return (
              <IconTip
                key={slug}
                label={name}
                trigger={
                  <div
                    role="option"
                    aria-label={name}
                    aria-selected={isLit}
                    data-game={slug}
                    tabIndex={slug === tabStop ? 0 : -1}
                    onClick={() => pick(slug)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) lead();
                    }}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-sm transition-[opacity,scale,translate,box-shadow] duration-300",
                      isLit
                        ? "ring-calm -translate-y-1 scale-112 ring-3"
                        : "opacity-60 group-hover/shelf:opacity-100",
                    )}
                  >
                    {cover}
                  </div>
                }
              />
            );
          })}
        </Carousel>
      </div>
    </>
  );
};

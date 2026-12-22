"use client";

import { useState } from "react";

import { getGameCoverSlug } from "@/modules/reference/features/games/data/game-images";
import { getGameCoverPixelSize } from "@/modules/reference/features/games/domain/game-cover-sizes";
import { getGameColourStyle } from "@/modules/reference/features/games/utils/game-color-styles";
import { getGameInitials } from "@/modules/reference/features/games/utils/game-display";
import { StandInText } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";
import { showBeforeLoaded } from "@/shared/utils/show-before-loaded";

/*
 * Each place a cover appears. A cover keeps its own width, so every
 * platform's box keeps its shape; the stand-in of a game Voydex has no
 * cover of is a 3:4 box. A size that fits the cover into a square (`fit`)
 * says which side fills it, by whether the box is taller or wider.
 */
type CoverSizeClassNames = {
  fallback: string;
  fit?: { tall: string; wide: string };
  image: string;
};

const coverSizeClassNames = {
  /*
   * The Play's docked bar and the Team Planner's game: 40px tall in a thin
   * white frame, its width from its own shape.
   */
  dock: {
    fallback: "text-12 h-10 w-auto border-[2.5px] border-white",
    image: "h-10 w-auto max-w-none border-[2.5px] border-white",
  },
  /*
   * A Play's cover on the phone's red title bar: 32px tall in a thin white
   * frame, its width from its own shape. The small corner, as a phone's
   * rows: the full one turns a cover this small into a pill.
   */
  bar: {
    fallback: "text-12 h-8 w-auto rounded-xs border-2 border-white",
    image: "h-8 w-auto max-w-none rounded-xs border-2 border-white",
  },
  /*
   * A game in a list of rows (Where to find, exclusives, Plays, time
   * played): the docked size, its true width, centred in a 48px slot that
   * fits the widest box, so the names beside every cover line up. On a
   * phone, where a list of Plays is a list of these, it takes the small
   * corner, so a slim box still reads as a box.
   */
  row: {
    fallback:
      "text-12 h-10 w-auto border-[2.5px] border-white max-md:rounded-xs",
    image:
      "h-10 w-auto max-w-none border-[2.5px] border-white max-md:rounded-xs",
  },
  /*
   * The Play header's cover, in a white frame: every platform's box stands
   * 72px tall, 100px from `sm`, and takes its width from its own shape.
   */
  header: {
    fallback: "text-20 sm:text-24 h-18 w-auto border-4 border-white sm:h-25",
    image: "h-18 w-auto border-4 border-white sm:h-25",
  },
  /*
   * The Codex game header's cover, in a white frame: 110px wide on phones,
   * where it sits above the title; beside it, every game's box stands 284px
   * tall, as tall as the eyebrow, title, switches, Pokédex pills and
   * description.
   */
  hero: {
    fallback:
      "text-32 md:text-44 w-27.5 border-4 border-white md:h-71 md:w-auto",
    image: "h-auto w-27.5 max-w-full border-4 border-white md:h-71 md:w-auto",
  },
  /*
   * A played game's collector card: the cover fits the card's picture box,
   * as a Pokémon's art fits its own, so the two cards stand as tall. That
   * box is wider than any game's, so a cover of a known shape fills its
   * height.
   */
  card: {
    fallback: "text-20 sm:text-24 h-full",
    fit: { tall: "h-full max-w-full", wide: "h-full max-w-full" },
    image: "max-h-full max-w-full",
  },
  /* A picker option's picture: the cover fits its 36px tile. */
  option: {
    fallback: "text-12 h-8 w-6 rounded-xs border-2",
    fit: {
      tall: "h-8 rounded-xs border-2",
      wide: "w-8 rounded-xs border-2",
    },
    image: "max-h-8 max-w-8 rounded-xs border-2",
  },
  /* The Codex's game card: the cover fits a 124px square (90px on phones). */
  shelf: {
    fallback: "text-20 sm:text-24 h-22.5 sm:h-31",
    fit: { tall: "h-22.5 sm:h-31", wide: "w-22.5 sm:w-31" },
    image: "max-h-22.5 max-w-22.5 sm:max-h-31 sm:max-w-31",
  },
  /*
   * A Play's cover in a slim row (Home's Continue): every platform's box
   * stands 64px tall in the white frame, its width from its shape.
   */
  slim: {
    fallback: "text-15 h-16 w-auto border-4 border-white",
    image: "h-16 w-auto max-w-none border-4 border-white",
  },
  /*
   * A Play's cover on the Plays list, framed like the Play header's: every
   * platform's box stands 80px tall, 96px from `sm`, its width from its shape.
   */
  token: {
    fallback: "text-20 sm:text-24 h-20 w-auto border-4 border-white sm:h-24",
    image: "h-20 w-auto max-w-full border-4 border-white sm:h-24",
  },
  /*
   * The covers in a carousel. Every cover in one carousel stands the same
   * height and takes its width from its box's shape; carousels may differ in
   * height, the covers in one never do. The game picker (Start a Play,
   * Home's first Play) is 118px.
   */
  picker: {
    fallback: "text-24 h-29.5 w-auto max-w-none",
    image: "h-29.5 w-auto max-w-none",
  },
  /* The game picker in New Play, a step larger: 150px. */
  pickerLarge: {
    fallback: "text-28 h-37.5 w-auto max-w-none",
    image: "h-37.5 w-auto max-w-none",
  },
} as const satisfies Record<string, CoverSizeClassNames>;

type GameCoverProps = {
  /* Empty when a visible name beside the cover already says which game it is. */
  alt: string;
  className?: string;
  coverImageUrl: string | null;
  /*
   * Loads at once and ahead of the rest, for covers in view when the page
   * or shelf opens, so they are drawn with the page.
   */
  eager?: boolean;
  gameName: string;
  /*
   * Colours the stand-in, when there is no art, in the game's own colour,
   * and gives it the game's box shape.
   */
  gameSlug?: string;
  size?: keyof typeof coverSizeClassNames;
};

/*
 * A game's box: the real cover when there is one, otherwise a cover-shaped
 * stand-in with the game's initials in its colour. A cover that fails to load
 * falls back to the stand-in too. Every cover, everywhere, sits in a white
 * frame on a soft shadow, as a box on a shelf: the same 4px frame at every
 * size, except the thumbnails (a picker option, a docked bar, the phone's title
 * bar), where 4px
 * would cover the art.
 *
 * A cover never grows into place: it is told how many pixels its stored art
 * is (`getGameCoverPixelSize`), so it stands at its final size on a quiet
 * tint from the first paint, loaded or not.
 */
const GameCoverBox = ({
  alt,
  className,
  coverImageUrl,
  eager = false,
  gameName,
  gameSlug,
  size,
}: GameCoverProps) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const sizeClassNames: CoverSizeClassNames | null = size
    ? coverSizeClassNames[size]
    : null;
  const pixelSize = getGameCoverPixelSize(
    gameSlug ?? getGameCoverSlug(coverImageUrl),
  );
  const markCoverFailed = () => {
    setFailedImageUrl(coverImageUrl);
  };

  if (!coverImageUrl || failedImageUrl === coverImageUrl) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        style={{
          ...(gameSlug ? getGameColourStyle(gameSlug) : null),
          aspectRatio: pixelSize
            ? `${pixelSize.width} / ${pixelSize.height}`
            : undefined,
        }}
        className={cn(
          "bg-game-strong font-display shadow-cover grid aspect-3/4 shrink-0 place-items-center rounded-sm border-4 border-white bg-clip-padding font-semibold text-white",
          sizeClassNames?.fallback,
          className,
        )}
      >
        <StandInText text={getGameInitials(gameName)} />
      </span>
    );
  }

  const fit =
    pixelSize && sizeClassNames?.fit
      ? sizeClassNames.fit[pixelSize.width > pixelSize.height ? "wide" : "tall"]
      : null;

  return (
    // Served as the plain file from voydex-assets, like every Pokémon image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={coverImageUrl}
      alt={alt}
      /*
       * The stored art's size: the browser keeps that shape while the cover
       * loads, and the classes below still size it (they set both sides to
       * `auto`).
       */
      width={pixelSize?.width}
      height={pixelSize?.height}
      /*
       * A cover in view as the page opens is asked for first and drawn in
       * step with the page. Any other waits until it is near, and never
       * holds the page up while it decodes.
       */
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding={eager ? undefined : "async"}
      className={cn(
        "bg-surface-2 shadow-cover block h-auto w-auto shrink-0 rounded-sm border-4 border-white",
        fit ?? sizeClassNames?.image,
        className,
      )}
      onError={markCoverFailed}
      onLoad={showBeforeLoaded}
      ref={(image) => {
        // A cover that failed before hydration never fires onError.
        if (image?.complete && !image.naturalWidth) {
          markCoverFailed();
        }
      }}
    />
  );
};

/* A `row` cover sits in its slot; every other size is the box alone. */
export const GameCover = (props: GameCoverProps) =>
  props.size === "row" ? (
    <span className="flex w-12 shrink-0 justify-center">
      <GameCoverBox {...props} />
    </span>
  ) : (
    <GameCoverBox {...props} />
  );

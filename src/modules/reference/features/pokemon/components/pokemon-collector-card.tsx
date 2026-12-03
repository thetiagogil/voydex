import type { ReactElement } from "react";

import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import { IconTip } from "@/shared/components/icon-tip";
import { dropTargetRingClassName } from "@/modules/reference/features/pokemon/components/drop-target-ring";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import {
  CornerBubble,
  PlayStateMark,
  ShinyMark,
  WarningMark,
} from "@/shared/components/corner-bubble";
import { Link } from "@/shared/components/link";
import { FallbackImage } from "@/shared/components/fallback-image";
import { cardTiltClassName, cardTiltHandlers } from "@/shared/utils/card-tilt";
import { cn } from "@/shared/utils/cn";

type CollectorCardType = { name: string; slug: string };

export type PokemonCollectorCardSize = "lg" | "md" | "sm";

type PokemonCollectorCardProps = {
  /*
   * A card standing for a Pokémon that isn't yours right now, such as a
   * Plan's target in a Play: `missing` (not caught yet) is the Pokédex's
   * dashed outline round its silhouette, `past` (it was yours here, then
   * retired or was replaced) the same card in white. `unowned` is one you
   * never had on a team (a favourite at no Plays): the same white card, as
   * the colour is for what is yours.
   */
  absent?: "missing" | "past" | "unowned";
  className?: string;
  /*
   * In a Play's Pokédex: caught is the card of yours with the Poké Ball,
   * seen the same shape in white with the eye and nothing behind the art,
   * missing a dashed outline round the silhouette. Its Play state mark takes
   * the top-right, level with its number and as far in from its side.
   */
  dexState?: "caught" | "missing" | "seen";
  /*
   * What a card you can press adds after what it shows, read but not seen,
   * such as "See its Plays" or "Active slot 2".
   */
  detail?: string;
  imageUrl: string | null;
  /*
   * One short fact at the right end of the top line, such as "4 Plays" or
   * "Your partner". No caller passes it with a `level`.
   */
  count?: string;
  /* With `href`, the card is a link; with `onClick`, a button you can pick. */
  href?: string;
  /* On a team: its level, at the right end of the top line. */
  level?: number | null;
  name: string;
  /*
   * The form's full name where `name` shows the species' alone (the Team
   * Planner's "Raichu" for "Alolan Raichu"): read in its place.
   */
  nameReadAs?: string | null;
  /* Its Pokédex number, at the start of the top line. */
  number?: string;
  onClick?: () => void;
  /*
   * On a card you can pick: whether it is the one whose sheet or panel is
   * open. Picked, its frame takes the type's full colour. Leave it out on
   * a button that only opens something.
   */
  selected?: boolean;
  shiny?: boolean;
  /*
   * Off where the card stands for more than one Pokémon (a family), so its
   * types would mislead. The colour still follows `types`.
   */
  showTypes?: boolean;
  /*
   * `md` in a set (the Collection) and `lg` on a team, one build so the
   * two match, `sm` for a few in passing. `md` and `lg` step down to `sm`
   * by themselves where the card is narrow (three across on a phone).
   */
  size?: PokemonCollectorCardSize;
  /* Where a dragged Pokémon would land: the accent ring round its frame. */
  target?: boolean;
  /* A hover and focus note on the card, such as a form's full name. */
  tip?: string | null;
  /*
   * Off where the card's place turns instead, carrying what sits on its
   * corners (a team slot's ×, Old friends' family tip).
   */
  tilt?: boolean;
  types: CollectorCardType[];
  /*
   * An amber warning mark in the art's corner, such as a Play's rule it
   * breaks; the words are read, not seen.
   */
  warning?: string;
};

/*
 * A card's parts by size, shared with the open slot that stands beside it
 * (`PokemonEmptySlot`), so both keep one height. The art's box follows the
 * card's width up to a height of its own, so a card in a wide column never
 * grows past its size. From 9.5rem up a card has room for its full form:
 * the name in the display face and the types in words. A card in a set
 * (`md`, the Collection) and one on a team (`lg`) share one build, so the
 * two read as the same card.
 */
const fullCardClassNames = {
  name: "copy-strong @min-[9.5rem]/collector:font-display @min-[9.5rem]/collector:text-17 @min-[9.5rem]/collector:font-semibold",
  typesLine: "h-4.5 @min-[9.5rem]/collector:h-6",
  art: "aspect-square max-h-44",
};

/*
 * A narrow card of yours (three across on a phone narrower than about
 * 390px, a card under about 110px): its band thins a step and its name
 * steps down to 13px, so a name such as "Fletchinder" stays whole. On the
 * narrowest (a 320px phone) the band thins again and the name tightens.
 * Shared with the open slot beside it, whose padding stands for the band
 * and the panel's edge together, so both keep one height. A Pokédex entry
 * has its own narrow form.
 */
export const collectorCardNarrowClassNames = {
  band: "@max-[6.25rem]/collector:p-1 @max-[5.5rem]/collector:p-0.5",
  name: "@max-[6.25rem]/collector:text-13 @max-[5.5rem]/collector:tracking-tight",
  slot: "@max-[6.25rem]/collector:p-1.5 @max-[5.5rem]/collector:p-1",
};

export const collectorCardSizeClassNames: Record<
  PokemonCollectorCardSize,
  { art: string; name: string; typesLine: string }
> = {
  lg: fullCardClassNames,
  md: fullCardClassNames,
  sm: {
    name: "copy-strong",
    typesLine: "h-4.5",
    art: "aspect-square max-h-24",
  },
};

/*
 * The Collection's grid of collector cards (its Pokémon, its favourites, its
 * games): two across on phones, then as many 172px columns as fit.
 */
export const collectorCardGridClassName =
  "grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-[repeat(auto-fill,minmax(172px,1fr))] sm:gap-x-4";

/*
 * A glint that crosses a collector card under the pointer, as light across
 * a real one, while the card turns toward the pointer: the Pokémon card and
 * the played game card share it. The card is `group/collector`, `relative`
 * and clips its overflow.
 */
export const CollectorCardGlint = () => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-y-0 w-1/4 translate-x-[-150%] -skew-x-12 bg-white/50 blur-md transition-transform duration-500 group-hover/collector:translate-x-[500%] motion-reduce:hidden"
  />
);

/*
 * The card of a Pokémon that is yours, everywhere it is one: in the
 * Collection, on a team, in a Plan, as your partner. It reads as a real
 * card, all in its type's colour: a frame, then the paler face as a band
 * round one light panel holding its art (one box per size), its number and
 * a count where it has them or its level on a team along the panel's top,
 * a warning and the shiny mark in the panel's top corners, its name
 * centred under the art, then its types centred on one line, so every card
 * in a grid stands as tall as the next. A favourite on no team yet is the same
 * card in white ("0 Plays", `absent="unowned"`): the same shape, so a grid
 * stays even, without the colour that says it is yours. A Pokémon you only
 * look up is a `PokemonCard`.
 */
export const PokemonCollectorCard = ({
  absent,
  className,
  count,
  detail,
  dexState,
  href,
  imageUrl,
  level,
  name,
  nameReadAs,
  number,
  onClick,
  selected,
  shiny = false,
  showTypes = true,
  size = "md",
  target = false,
  tilt = true,
  tip,
  types,
  warning,
}: PokemonCollectorCardProps) => {
  const primaryType = types.find((type) => isPokemonTypeSlug(type.slug));
  const style = getPokemonTypeCssVariables(
    (primaryType?.slug as PokemonTypeSlug | undefined) ?? null,
  );
  const sizeClassName = collectorCardSizeClassNames[size];
  /* The top line's right end: the count, else the level (a team card). */
  const topRight = count || (level ? `Lv. ${level}` : null);
  const hasTopLine = Boolean(number || topRight);
  /*
   * The top line is the card's own: the art always stands below its words,
   * so no Pokémon reaches under its level or its count. A card with marks
   * but no top line (a Team Plan's off-plan Pokémon) stands its art below
   * too, so a mark in the corner stays off it. A Pokédex entry's picture
   * fills its box but for a little room at the top, so its number and Play
   * state stay readable over it.
   */
  const artBelowLine = !dexState && (hasTopLine || shiny || Boolean(warning));
  /*
   * Under a right end alone (a level, "4 Plays", "Your partner") the art
   * takes all the room the line leaves, so the Pokémon stays as large as
   * the card allows; beside a number (the Collection) it keeps its margin.
   */
  const artFillsBelowLine = artBelowLine && hasTopLine && !number;
  /* Not caught, or not yours now: a dashed outline round the silhouette. */
  const missing = dexState === "missing" || absent === "missing";
  /* Seen, yours before, or never yours: the card in white. */
  const white =
    dexState === "seen" || absent === "past" || absent === "unowned";
  /* Either keeps the shape without the colour. */
  const plain = missing || white;
  /* A mark in the panel's top-right corner, past the top line's end. */
  const rightMark = shiny;
  /*
   * A shiny Pokémon that breaks a rule has a mark in both corners. Below
   * the card's full form the line between them holds the level's number
   * alone, centred. A narrow card (under about 110px) has no room for even
   * that, so its shiny mark is read but not drawn: the picture is already
   * in its shiny colours, and the warning and the level say more.
   */
  const bothMarks = rightMark && Boolean(warning);

  const cardClassName = cn(
    "group/collector focus-ring @container/collector relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg p-1.5 text-left transition-colors duration-150",
    tilt && cardTiltClassName,
    white
      ? "plain-card p-1.25"
      : missing
        ? "empty-slot p-1"
        : selected
          ? "card-frame-picked"
          : "card-frame",
    target && dropTargetRingClassName,
    className,
  );
  /*
   * Read in this order: the name, the top line (the level on a team), the
   * types, then the art's marks. The art is placed over the name with the
   * top line along its top and the marks in the panel's top corners, the types
   * under the name.
   */
  const tiltHandlers = tilt ? cardTiltHandlers : undefined;
  const content = (
    <>
      {/*
       * The face is a band in the type's colour round one light panel that
       * holds the art, the name and the types. The band and the panel's
       * own edge add up to the face's old padding, so the card keeps its
       * height and the open slot still matches it.
       */}
      <span
        className={cn(
          "flex min-w-0 flex-1 flex-col rounded-[1.125rem] p-1.5",
          !plain && "card-face",
          /* The narrowest Pokédex card gives its name the band's room. */
          dexState
            ? "@max-[6rem]/collector:p-0.5"
            : collectorCardNarrowClassNames.band,
        )}
      >
        <span
          className={cn(
            "relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-sm p-0.5",
            !plain && "card-panel",
            dexState && "@max-[6rem]/collector:px-0",
          )}
        >
          {/* The panel's one flourish: a pale arc behind the art, from its top corner. */}
          {plain ? null : (
            <span
              aria-hidden
              className="absolute inset-0 mx-auto mb-auto aspect-square w-[112%] translate-x-2/5 -translate-y-2/5 rounded-full border-[10cqw] border-(--t)/10"
            />
          )}
          <span
            className={cn(
              "relative order-3 mt-2 flex min-w-0 items-baseline justify-center gap-2",
              dexState && "@max-[6rem]/collector:mt-1",
            )}
          >
            <span
              data-slot="collector-name"
              className={cn(
                "descender-room leading-tight",
                /*
                 * A Pokédex entry's name wraps to a second line rather than
                 * cut, as a missing one is only a silhouette; the grid's
                 * row keeps the cards beside it level. On the narrowest
                 * card (four across on a phone) it steps down to 12px on
                 * one line, so a tile never ends a name on a lone letter.
                 */
                dexState
                  ? "line-clamp-2 text-center text-balance wrap-break-word"
                  : "truncate",
                sizeClassName.name,
                dexState
                  ? "@max-[6rem]/collector:copy-mark @max-[6rem]/collector:line-clamp-1 @max-[6rem]/collector:tracking-tight"
                  : collectorCardNarrowClassNames.name,
                missing && "text-ink-3",
              )}
            >
              <PokemonShownName name={name} readAs={nameReadAs} />
            </span>
          </span>
          {hasTopLine ? (
            /*
             * Drawn over the top of the art's box (it takes back its own
             * height), so a card with a top line and one without keep one
             * art box and one height: the art stands below it.
             */
            <span
              data-slot="collector-top-line"
              className={cn(
                "text-ink-tint copy-mark relative z-10 order-1 -mb-6 flex h-6 min-w-0 items-baseline justify-between gap-2 px-2 pt-1.5 tabular-nums",
                /*
                 * Room for the marks in the panel's corners: the shiny mark
                 * on the right, a warning on the left. On a narrow card (a
                 * 320px phone) the room and the gap tighten so a number and
                 * a count still fit whole beside the mark.
                 */
                rightMark && "pr-9",
                /*
                 * Only a line with a number tightens: a level or a count
                 * alone keeps the full room, so it never runs under the mark.
                 */
                rightMark &&
                  number &&
                  "@max-[9.5rem]/collector:gap-1 @max-[9.5rem]/collector:pr-7.5",
                /*
                 * A narrow card's number starts nearer the side, marked or
                 * not: a mark never moves the number, so cards side by side
                 * place it alike.
                 */
                number &&
                  !warning &&
                  !dexState &&
                  "@max-[9.5rem]/collector:pl-1",
                warning && "pl-9 @max-[9.5rem]/collector:pl-7.5",
                bothMarks &&
                  "@max-[9.5rem]/collector:pr-7.5 @max-[6.25rem]/collector:pr-2",
                /*
                 * A Pokédex entry's line is the same in every state and at
                 * every size. Its Play state mark is the bare 14px icon on
                 * the centre of the panel's round corner, 7px in from the
                 * top and the side, and the number is 7px in from its own
                 * side, centred on the mark, so caught, seen and missing
                 * place it alike. (The narrowest card's panel has no side
                 * padding, so the line brings all 7px.)
                 */
                dexState &&
                  "items-center px-1.25 pt-0.5 @max-[6rem]/collector:px-1.75",
              )}
            >
              {number ? <span className="shrink-0">{number}</span> : null}
              {topRight ? (
                <span
                  className={cn(
                    "ml-auto truncate",
                    bothMarks &&
                      "@max-[9.5rem]/collector:mr-auto @max-[6.25rem]/collector:mr-0",
                  )}
                >
                  {count || (
                    <>
                      {/*
                       * On the narrowest card with a mark beside it (three
                       * across on a 320px phone), and between two marks,
                       * the level shows its number alone; "Lv." is still
                       * read.
                       */}
                      <span
                        className={cn(
                          bothMarks
                            ? "@max-[9.5rem]/collector:sr-only"
                            : (rightMark || warning) &&
                                "@max-[6rem]/collector:sr-only",
                        )}
                      >
                        Lv.{" "}
                      </span>
                      {level}
                    </>
                  )}
                </span>
              ) : null}
            </span>
          ) : null}
          {showTypes ? (
            <span
              className={cn(
                "relative order-4 mt-auto box-content flex items-end justify-center pt-1.5",
                sizeClassName.typesLine,
                /*
                 * The narrowest Pokédex card is a tile in a list you scan:
                 * number, picture and name, so three rows fit a phone.
                 */
                dexState && "@max-[6rem]/collector:hidden",
              )}
            >
              <PokemonTypeList
                types={types}
                badgeDisplay="icon"
                badgeSize="sm"
                className={cn(
                  "gap-1",
                  size !== "sm" && "@min-[9.5rem]/collector:hidden",
                )}
              />
              {size === "sm" ? null : (
                <PokemonTypeList
                  types={types}
                  badgeDisplay="label"
                  badgeSize="sm"
                  className="hidden gap-1 @min-[9.5rem]/collector:flex"
                />
              )}
            </span>
          ) : null}
          <span
            data-slot="collector-art"
            className={cn(
              "relative order-2",
              sizeClassName.art,
              dexState && "@max-[6rem]/collector:max-h-17",
            )}
          >
            <FallbackImage
              src={imageUrl}
              name={name}
              /* A Pokédex draws its entries in long batches: load as they come near. */
              loading={dexState ? "lazy" : undefined}
              /*
               * Placed by its box, so a capped box still holds it; under a
               * top line it stands below the line's words.
               */
              className={cn(
                "absolute inset-0 mx-auto aspect-square",
                missing && "opacity-10 brightness-0",
                artFillsBelowLine
                  ? "mt-6 h-[calc(100%-1.5rem)]"
                  : artBelowLine
                    ? "mt-6 mb-auto h-[calc(90%-1.5rem)]"
                    : dexState
                      ? /*
                         * A Pokédex entry: the whole box, a little room
                         * under its number. On the narrowest card the
                         * picture stands clear below the number and mark.
                         */
                        "mt-4 mb-auto h-[calc(100%-1rem)] @max-[6rem]/collector:mt-4.5 @max-[6rem]/collector:h-[calc(100%-1.125rem)]"
                      : "my-auto h-[90%]",
              )}
              /* A missing Pokémon's art is a silhouette; its stand-in letter stays readable. */
              fallbackClassName={
                missing ? "opacity-100 brightness-100" : undefined
              }
            />
          </span>
          {/*
           * The marks in the panel's top corners, along the top line: a
           * warning on its left (a card with one has no number there), the
           * shiny mark on its right with the count or level just before it.
           * Read last, after the types. A Pokédex entry's Play state takes
           * the right corner the same way, and its number lines up with it.
           */}
          {warning ? (
            <CornerBubble border="sticker" corner="inside-top-left">
              <WarningMark label={warning} />
            </CornerBubble>
          ) : null}
          {dexState === "caught" || dexState === "seen" ? (
            <CornerBubble
              border="sticker"
              corner="inside-top-right"
              className="pointer-events-none top-1.75 right-1.75"
            >
              <PlayStateMark state={dexState} />
            </CornerBubble>
          ) : null}
          {shiny ? (
            <CornerBubble
              border="sticker"
              corner="inside-top-right"
              className={cn(bothMarks && "@max-[6.25rem]/collector:sr-only")}
            >
              <ShinyMark />
            </CornerBubble>
          ) : null}
        </span>
      </span>
      {/* A Pokédex card's button covers it, so its glint could never play. */}
      {dexState ? null : <CollectorCardGlint />}
      {detail && (href || onClick) ? (
        <span className="sr-only">, {detail}</span>
      ) : null}
    </>
  );

  let card: ReactElement;

  if (href) {
    card = (
      <Link
        href={href}
        style={style}
        className={cardClassName}
        {...tiltHandlers}
      >
        {content}
      </Link>
    );
  } else if (onClick) {
    card = (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        style={style}
        className={cardClassName}
        {...tiltHandlers}
      >
        {content}
      </button>
    );
  } else {
    card = (
      <article style={style} className={cardClassName} {...tiltHandlers}>
        {content}
      </article>
    );
  }

  return <IconTip label={tip} trigger={card} />;
};

import type { ReactElement } from "react";

import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import type { PokemonCardTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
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
import { AppIcon, appIcons } from "@/shared/components/app-icon";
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
  /*
   * A Pokémon on its way to another, such as a Plan's target in a Play
   * (the card shows Charmander, the Plan asks for Charizard): the one it is
   * heading for, small after an arrow at the right end of the top line.
   * It takes that end, so a card with a goal shows no count or level. Say
   * it in `detail` too: the picture is not read and opens no tip of its own
   * (the card is the one button).
   */
  goal?: {
    imageUrl: string | null;
    name: string;
    typeSlugs: readonly string[];
  };
  /* With `href`, the card is a link; with `onClick`, a button you can pick. */
  href?: string;
  /*
   * Room for the top line with nothing on it. A card on a team (`lg`: the
   * Roster, Overview, a Plan's targets in a Play) keeps it, so the same
   * Pokémon stands at one place and size on every team card, with a level
   * or without one. The Team Planner's cards never show a level and leave
   * it out, so their small cards on a phone keep a big picture.
   */
  keepTopLine?: boolean;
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
   * by themselves where the card is narrow (two across on a 320px phone).
   */
  size?: PokemonCollectorCardSize;
  /* Where a dragged Pokémon would land: the accent ring round its frame. */
  target?: boolean;
  /*
   * Its Pokémon tip, where the card's words leave something out (a form's
   * full name): the card's picture and types fill in the rest.
   */
  tip?: PokemonCardTip | null;
  /*
   * Off where the card's place turns instead, carrying what sits on its
   * corners (a team slot's ×, Old friends' family tip).
   */
  tilt?: boolean;
  types: CollectorCardType[];
  /*
   * An amber warning mark at the left end of the top line, such as a
   * Play's rule it breaks; the words are read, not seen.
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
  /*
   * A card three across on a phone (under 7.5rem) says its name at 13px, so
   * a long one ("Barraskewda") stays whole.
   */
  name: "copy-strong @max-[7.5rem]/collector:copy-label @min-[9.5rem]/collector:font-display @min-[9.5rem]/collector:text-17 @min-[9.5rem]/collector:font-semibold",
  typesLine: "h-4.5 @min-[9.5rem]/collector:h-6",
  art: "aspect-square max-h-44",
};

export const collectorCardSizeClassNames: Record<
  PokemonCollectorCardSize,
  { art: string; name: string; typesLine: string }
> = {
  lg: fullCardClassNames,
  md: fullCardClassNames,
  sm: {
    /* Three across on a phone, its name at 13px as a full card's. */
    name: "copy-strong @max-[7.5rem]/collector:copy-label",
    typesLine: "h-4.5",
    art: "aspect-square max-h-24",
  },
};

/*
 * Collector cards on a phone, three across as the Team Planner's from a
 * 360px phone up (two on a smaller one, where a third card would leave its
 * Pokémon too small and cut a long name): the Roster, a Plan's targets and
 * the Pokédex in a Play, so a card stands at one size on all three and its
 * name is whole.
 */
export const collectorCardPhoneGridClassName =
  "grid grid-cols-2 gap-3 min-[22.5rem]:grid-cols-3 min-[22.5rem]:gap-2";

/*
 * The Collection's grid of collector cards (its Pokémon, its favourites, its
 * games): on a phone the same three across as a team's (two below 360px),
 * then from 768px as many 172px columns as fit.
 */
export const collectorCardGridClassName = `${collectorCardPhoneGridClassName} md:grid-cols-[repeat(auto-fill,minmax(172px,1fr))] md:gap-x-4 md:gap-y-4`;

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
 * a warning and the shiny mark at the left end of that line, its name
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
  goal,
  href,
  imageUrl,
  keepTopLine: keepTopLineProp,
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
  /*
   * The top line's words: a number at its left end, a count or level at its
   * right, or the Pokémon it is heading for.
   */
  const hasWords = Boolean(number || topRight || goal);
  /* Its marks, which stand at its left end, after the number. */
  const hasMarks = shiny || Boolean(warning);
  const hasTopLine = hasWords || hasMarks;
  const keepTopLine = keepTopLineProp ?? size === "lg";
  /*
   * The top line is the card's own: the art always stands below it, so no
   * Pokémon reaches under its level, its count or a mark. A Pokédex
   * entry's picture fills its box but for a little room at the top, so its
   * number and Play state stay readable over it.
   */
  const artBelowLine = !dexState && (hasTopLine || keepTopLine);
  /*
   * Under a right end alone (a level, "4 Plays", "Your partner") or on a
   * team card the art takes all the room the line leaves, so the Pokémon
   * stays as large as the card allows; beside a number (the Collection) it
   * keeps its margin.
   */
  const artFillsBelowLine =
    artBelowLine && !number && (hasWords || keepTopLine);
  /* Not caught, or not yours now: a dashed outline round the silhouette. */
  const missing = dexState === "missing" || absent === "missing";
  /* Seen, yours before, or never yours: the card in white. */
  const white =
    dexState === "seen" || absent === "past" || absent === "unowned";
  /* Either keeps the shape without the colour. */
  const plain = missing || white;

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
          /*
           * A Pokédex card three across on a phone gives its name the
           * band's room, so the longest name stays whole on one line.
           */
          dexState && "@max-[7.5rem]/collector:p-0.5",
        )}
      >
        <span
          className={cn(
            "relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-sm p-0.5",
            !plain && "card-panel",
            dexState && "@max-[7.5rem]/collector:px-0",
          )}
        >
          {/* The panel's one flourish: a pale arc behind the art, from its top corner. */}
          {plain ? null : (
            <span
              aria-hidden
              className="absolute inset-0 mx-auto mb-auto aspect-square w-[112%] translate-x-2/5 -translate-y-2/5 rounded-full border-[10cqw] border-(--t)/10"
            />
          )}
          <span className="relative order-3 mt-2 flex min-w-0 items-baseline justify-center gap-2">
            <span
              data-slot="collector-name"
              className={cn(
                "descender-room leading-tight",
                /*
                 * A Pokédex entry's name wraps to a second line rather than
                 * cut, as a missing one is only a silhouette; the grid's
                 * row keeps the cards beside it level. A one-word name fits
                 * one line on every card the grid draws.
                 */
                dexState
                  ? "line-clamp-2 text-center text-balance wrap-break-word"
                  : "truncate",
                sizeClassName.name,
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
                /*
                 * One line on every card, at every size, centred on the
                 * centre of the panel's round corners (14px down). Its left
                 * end starts 7px in: the number where the card has one, then
                 * its marks (a warning, then the shiny mark), bare 14px
                 * icons, so a card without a number has its first mark on
                 * the corner's centre. Its right end is the level or the
                 * count, 7px in, and nothing ever moves it: a mark never
                 * stands on that side. (A Pokédex card three across on a
                 * phone has no side padding on its panel, so its line
                 * brings all 7px.)
                 */
                "text-ink-tint copy-mark relative z-10 order-1 -mb-6 flex h-6 min-w-0 items-center gap-1.5 px-1.25 pt-0.5 tabular-nums",
                dexState && "@max-[7.5rem]/collector:px-1.75",
              )}
            >
              {number ? <span className="shrink-0">{number}</span> : null}
              {hasMarks ? (
                /*
                 * Drawn here, read last: their words follow the types. The
                 * letters' ink sits 1px above the middle of their line, so
                 * the marks rise 1px to stand level with it, on the centre
                 * of the panel's corner.
                 */
                <span
                  aria-hidden
                  data-slot="collector-marks"
                  className="mb-0.5 flex shrink-0 items-center gap-1"
                >
                  {warning ? <WarningMark /> : null}
                  {shiny ? <ShinyMark /> : null}
                </span>
              ) : null}
              {goal ? (
                <span
                  aria-hidden
                  data-slot="collector-goal"
                  className="text-ink-tint ml-auto flex shrink-0 items-center gap-0.5"
                >
                  <AppIcon icon={appIcons.actions.continue} size="sm" />
                  <PokemonAvatar
                    decorative
                    noTip="covered"
                    className="size-5"
                    imageUrl={goal.imageUrl}
                    name={goal.name}
                    typeSlugs={goal.typeSlugs}
                  />
                </span>
              ) : topRight ? (
                <span className="ml-auto truncate">
                  {count || (
                    <>
                      {/*
                       * On a card three across on a phone, with a mark
                       * beside it, the level shows its number alone, so
                       * "100" stays whole; "Lv." is still read.
                       */}
                      <span
                        className={cn(
                          hasMarks && "@max-[7.5rem]/collector:sr-only",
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
            /* The card says its name, number and types: its tip is `tip`. */
            data-no-pokemon-tip="shown"
            className={cn("relative order-2", sizeClassName.art)}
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
                         * under its number.
                         */
                        "mt-4 mb-auto h-[calc(100%-1rem)]"
                      : "my-auto h-[90%]",
              )}
              /* A missing Pokémon's art is a silhouette; its stand-in letter stays readable. */
              fallbackClassName={
                missing ? "opacity-100 brightness-100" : undefined
              }
            />
          </span>
          {/*
           * What the top line's marks say, read last, after the types. A
           * Pokédex entry's Play state takes the panel's top-right corner,
           * where that card has no words, level with its number.
           */}
          {warning ? <span className="sr-only">, {warning}</span> : null}
          {dexState === "caught" || dexState === "seen" ? (
            <CornerBubble
              border="sticker"
              corner="inside-top-right"
              className="pointer-events-none"
            >
              <PlayStateMark state={dexState} />
            </CornerBubble>
          ) : null}
          {shiny ? <span className="sr-only">, Shiny</span> : null}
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

  return (
    <PokemonTip
      pokemon={
        tip
          ? { ...tip, imageUrl, typeSlugs: types.map((type) => type.slug) }
          : null
      }
      trigger={card}
    />
  );
};

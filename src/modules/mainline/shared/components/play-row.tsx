import type {
  ComponentProps,
  ComponentPropsWithoutRef,
  CSSProperties,
  ReactNode,
} from "react";

import { Link } from "@/shared/components/actions/link";

import type { TrainerPlay } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { getPlayStatusTone } from "@/modules/mainline/shared/utils/play-status-tone";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { rowInteractionVariants } from "@/shared/components/ui/row-interaction";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

const toTypeSlug = (slug: string | null | undefined): PokemonTypeSlug | null =>
  slug && isPokemonTypeSlug(slug) ? slug : null;

const rowLayoutClassName =
  "grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3";

/* The row itself: a link that opens the Play, or a plain tile that shows it. */
const PlayRowFrame = ({
  children,
  className,
  href,
  label,
  linkProps,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
  label?: string;
  linkProps?: Omit<ComponentProps<typeof Link>, "className" | "href">;
}) =>
  href ? (
    <Link
      href={href}
      aria-label={label}
      {...linkProps}
      className={cn(
        rowInteractionVariants({ interaction: "action" }),
        /* Each Play is its own tile, so a list of them reads as cards. */
        "tile-link",
        rowLayoutClassName,
        className,
      )}
    >
      {children}
    </Link>
  ) : (
    <div className={cn("tile", rowLayoutClassName, className)}>{children}</div>
  );

type PlayRowPlay = Pick<TrainerPlay, "gameName" | "gameSlug" | "name"> &
  Partial<Pick<TrainerPlay, "statusName" | "statusSlug">>;

/*
 * One Play as a row inside a card or a sheet, the small form of the Plays
 * list's card and laid out like it: the game's cover, the Play's name, then
 * one line that starts with its status and says what the row is about (the
 * game, the Pokémon of yours that is there, the hours it took), and the
 * arrow of everything that opens a Play. Every list of Plays outside the
 * Plays list is this row: a Codex entry's In your Plays, a game's Your
 * Plays, the Collection's sheets and Statistics' time. In a family's sheet
 * the line starts with which Pokémon it is, in its type's colour. Without a
 * `label` the row's own words name it. Render inside a `ul`.
 */
export const PlayRow = ({
  className,
  detail,
  href,
  label,
  linkProps,
  play,
  pokemon,
  shiny = false,
  style,
}: {
  className?: string;
  /* What the row is about: one fact, or several set apart by space. */
  detail: ReactNode | readonly ReactNode[];
  /* Where the row opens the Play; without it the row only shows it. */
  href?: string;
  label?: string;
  /* Handlers for the link, such as a chart's hover focus. */
  linkProps?: Omit<ComponentProps<typeof Link>, "className" | "href">;
  play: PlayRowPlay;
  pokemon?: { name: string; typeSlug: string | null };
  shiny?: boolean;
  /* Variables the row's detail reads, such as a chart colour. */
  style?: CSSProperties;
}) => (
  <li style={style} className="flex min-w-0">
    <PlayRowFrame
      href={href}
      label={label}
      linkProps={linkProps}
      className={className}
    >
      <GameCover
        alt=""
        coverImageUrl={
          play.gameSlug ? getGameCoverImageUrlBySlug(play.gameSlug) : null
        }
        gameName={play.gameName}
        gameSlug={play.gameSlug ?? undefined}
        size="row"
      />
      <span className="min-w-0">
        <span className="text-ink copy-strong block truncate">{play.name}</span>
        <FactRow
          wrap={false}
          className="text-ink-2 copy-meta tabular-nums"
          facts={[
            play.statusName ? (
              <StatusBadge tone={getPlayStatusTone(play.statusSlug ?? null)}>
                {play.statusName}
              </StatusBadge>
            ) : null,
            shiny ? (
              <span className="type-ink inline-flex items-center gap-1 font-extrabold">
                <AppIcon icon={appIcons.product.shiny} size="sm" />
                Shiny
              </span>
            ) : null,
            pokemon ? (
              <span
                style={getPokemonTypeCssVariables(toTypeSlug(pokemon.typeSlug))}
                className="type-ink"
              >
                {pokemon.name}
              </span>
            ) : null,
            ...(Array.isArray(detail) ? detail : [detail]),
          ]}
        />
      </span>
      {href ? (
        <AppIcon
          icon={appIcons.actions.continue}
          size="md"
          className="text-ink-3"
        />
      ) : (
        <span />
      )}
    </PlayRowFrame>
  </li>
);

/*
 * The last row of a short list of Plays, which opens the whole list (such as
 * Statistics' See all): laid out like `PlayRow`, a round mark in the cover's
 * slot, so its words and arrow line up with the Plays above it. Render
 * inside the same `ul`.
 */
export const PlayRowMore = ({
  className,
  detail,
  title,
  ...buttonProps
}: Omit<ComponentPropsWithoutRef<"button">, "children" | "title"> & {
  /* What the rest is: one fact, or several set apart by space. */
  detail: ReactNode | readonly ReactNode[];
  title: ReactNode;
}) => (
  <li className="flex min-w-0">
    <button
      type="button"
      {...buttonProps}
      className={cn(
        rowInteractionVariants({ interaction: "action" }),
        "tile-link text-left",
        rowLayoutClassName,
        className,
      )}
    >
      <span className="flex w-12 shrink-0 justify-center">
        <IconDisc size="md">
          <AppIcon icon={appIcons.views.mainline.plays} size="md" />
        </IconDisc>
      </span>
      <span className="min-w-0">
        <span className="text-link copy-strong block truncate">{title}</span>
        <FactRow
          wrap={false}
          className="text-ink-2 copy-meta tabular-nums"
          facts={Array.isArray(detail) ? detail : [detail]}
        />
      </span>
      <AppIcon
        icon={appIcons.actions.continue}
        size="md"
        className="text-ink-3"
      />
    </button>
  </li>
);

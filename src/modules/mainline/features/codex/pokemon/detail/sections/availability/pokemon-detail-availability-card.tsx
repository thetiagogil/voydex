"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

import { Link } from "@/shared/components/actions/link";

import {
  getPokemonDetailSharedWhereToFindRows,
  getPokemonDetailWhereToFindSummary,
  type PokemonDetailWhereToFindSharedRow,
  type PokemonDetailWhereToFindPlace,
  type PokemonDetailWhereToFindRow,
  type PokemonDetailWhereToFindWay,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";
import {
  type PokemonDetailWhereMapPokemon,
  PokemonDetailWhereMapSheet,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-where-map-sheet";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { FoldSection } from "@/shared/components/surfaces/fold";
import { AppIcon, getWayIcon } from "@/shared/components/labels/app-icon";
import { TextLink } from "@/shared/components/actions/text-link";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* A row lists its first places until Show all, unless one more is all. */
const COMPACT_PLACE_COUNT = 2;
const WIDE_PLACE_COUNT = 8;

const OTHER_GAMES_PANEL_ID = "where-to-find-other-games";

/* "Sword or Shield" */
const missingGames = new Intl.ListFormat("en", { type: "disjunction" });

type PokemonDetailAvailabilityCardProps = {
  /*
   * A phone: the group the entry is read in shows, and the generation's
   * other games fold under one line. The card stays short, so what follows
   * it stays near.
   */
  compact?: boolean;
  /* The generation's groups in order, each with its games' and expansions' rows. */
  groups: {
    /* The group the entry is read in. */
    isOpen: boolean;
    rows: PokemonDetailWhereToFindRow[];
  }[];
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  /* Whose places a game's map shows, with its small picture. */
  pokemon: PokemonDetailWhereMapPokemon;
  /* What it is read in, as in "Generation VIII". */
  scopeName: string;
};

/*
 * A row's first places, then every one after Show all. The button leaves
 * the page once pressed, so the focus goes on to the first place it added.
 */
const useShownPlaces = (
  places: PokemonDetailWhereToFindPlace[],
  count: number,
) => {
  const [showAll, setShowAll] = useState(false);
  const firstAddedRef = useRef<HTMLLIElement>(null);
  const isCut = !showAll && places.length > count + 1;

  useEffect(() => {
    if (showAll) {
      firstAddedRef.current?.focus({ preventScroll: true });
    }
  }, [showAll]);

  return {
    isCut,
    shown: isCut ? places.slice(0, count) : places,
    showAll: () => setShowAll(true),
    /* What the place at `index` takes to be the one the focus goes on to. */
    getPlaceProps: (index: number) =>
      showAll && index === count
        ? {
            className: "focus-ring rounded-xs",
            ref: firstAddedRef,
            tabIndex: -1,
          }
        : {},
  };
};

const ShowAllPlaces = ({
  onShowAll,
  row,
}: {
  onShowAll: () => void;
  row: PokemonDetailWhereToFindSharedRow;
}) => (
  <TextLink
    standalone
    /* A line among the places: its 44px tap reaches past it. */
    className="-my-3 self-start"
    onClick={onShowAll}
  >
    Show all {row.places.length} places
    <span className="sr-only">
      {" "}
      in {row.names.map((name) => name.label).join(" and ")}
    </span>
  </TextLink>
);

/* A row's See on the map, when its games' map is drawn and a place of its is on it. */
const WhereToFindMap = ({
  pokemon,
  row,
}: {
  pokemon: PokemonDetailWhereMapPokemon;
  row: PokemonDetailWhereToFindSharedRow;
}) =>
  row.map ? (
    <PokemonDetailWhereMapSheet
      gameName={row.names.map((name) => name.label).join(" and ")}
      map={row.map}
      places={row.places}
      pokemon={pokemon}
    />
  ) : null;

/* How a Pokémon is met at a place, each way with its icon on its first line. */
const PlaceWays = ({
  ways,
}: {
  ways: PokemonDetailWhereToFindPlace["ways"];
}) => (
  <FactRow
    divide="line"
    className="text-ink-2"
    facts={ways.map((way) => (
      <span key={way.label} className="flex items-start gap-1.5 leading-5">
        <span className="flex h-lh shrink-0 items-center">
          <AppIcon icon={getWayIcon(way.slug)} size="sm" />
        </span>
        {way.label}
      </span>
    ))}
  />
);

/* The boxes of the games a row speaks for; an expansion has none. */
const RowCovers = ({
  className,
  names,
}: {
  className?: string;
  names: PokemonDetailWhereToFindSharedRow["names"];
}) => (
  <span
    aria-hidden
    className={cn("flex shrink-0 items-center gap-1", className)}
  >
    {names.map(({ cover }) =>
      cover ? (
        <GameCover
          key={cover.gameSlug}
          alt=""
          coverImageUrl={cover.coverImageUrl}
          gameName={cover.gameName}
          gameSlug={cover.gameSlug}
          size="option"
        />
      ) : null,
    )}
  </span>
);

/* Who a row speaks for ("Sword and Shield"), each game a link to its page. */
const RowNames = ({
  className,
  names,
}: {
  className?: string;
  names: PokemonDetailWhereToFindSharedRow["names"];
}) => (
  <span className={cn("min-w-0", className)}>
    {names.map((name, index) => (
      <Fragment key={name.label}>
        {index ? " and " : null}
        {name.href ? (
          <Link
            href={name.href}
            className="hover:text-link focus-ring rounded-xs underline-offset-4 hover:underline"
          >
            {name.label}
          </Link>
        ) : (
          name.label
        )}
      </Fragment>
    ))}
  </span>
);

/*
 * A row's ways. Beside its places a way met there (`saidByPlaces`) goes
 * unnamed, since they say how and where.
 */
const RowWays = ({
  describe,
  row,
}: {
  /* What stands under a way's name. */
  describe: (way: PokemonDetailWhereToFindWay) => string | null;
  row: PokemonDetailWhereToFindSharedRow;
}) =>
  row.ways
    .filter((way) => !(row.places.length && way.saidByPlaces))
    .map((way) => {
      const description = describe(way);

      return (
        <span key={way.key} className="block">
          <span className="block font-bold">{way.label}</span>
          {description ? (
            <span className="text-13 text-ink-2 block">{description}</span>
          ) : null}
        </span>
      );
    });

const isMissing = (row: PokemonDetailWhereToFindSharedRow) =>
  !row.ways.length && !row.places.length;

const RowMissing = ({ row }: { row: PokemonDetailWhereToFindSharedRow }) => (
  <span className="text-ink-2 font-semibold">{row.missingLabel}</span>
);

/*
 * A computer's row: the games at the left, then the ways and the places,
 * two across. A way keeps only this game's own note: its name says the rest.
 */
const WideWhereToFindRow = ({
  pokemon,
  row,
}: {
  pokemon: PokemonDetailWhereMapPokemon;
  row: PokemonDetailWhereToFindSharedRow;
}) => {
  const { getPlaceProps, isCut, showAll, shown } = useShownPlaces(
    row.places,
    WIDE_PLACE_COUNT,
  );

  return (
    <div className="grid grid-cols-[240px_minmax(0,1fr)] gap-x-6 pt-5 first:pt-0 lg:grid-cols-[300px_minmax(0,1fr)]">
      <dt className="flex min-w-0 items-start gap-3 font-extrabold">
        {/* One width for every row, so the names start on one line. */}
        <RowCovers names={row.names} className="w-22" />
        <RowNames names={row.names} className="pt-1" />
      </dt>
      <dd className="flex min-w-0 flex-col gap-3 pt-1">
        {isMissing(row) ? (
          <RowMissing row={row} />
        ) : (
          <RowWays row={row} describe={(way) => way.note} />
        )}
        {shown.length ? (
          <ul className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
            {shown.map((place, index) => {
              const { className, ...placeProps } = getPlaceProps(index);
              const { name, routes } = splitPlaceName(place.label);

              return (
                <li
                  key={place.key}
                  {...placeProps}
                  className={cn("text-13 min-w-0 leading-snug", className)}
                >
                  <span className="block font-bold">{name}</span>
                  {routes ? (
                    <span className="text-ink-3 block">In {routes}</span>
                  ) : null}
                  <PlaceWays ways={place.ways} />
                </li>
              );
            })}
          </ul>
        ) : null}
        {isCut ? <ShowAllPlaces row={row} onShowAll={showAll} /> : null}
        <WhereToFindMap pokemon={pokemon} row={row} />
      </dd>
    </div>
  );
};

/*
 * A phone's row: the games' boxes small beside their names, then the ways
 * and the places across the card, so a place keeps to one line.
 */
const CompactWhereToFindRow = ({
  pokemon,
  row,
}: {
  pokemon: PokemonDetailWhereMapPokemon;
  row: PokemonDetailWhereToFindSharedRow;
}) => {
  const { getPlaceProps, isCut, showAll, shown } = useShownPlaces(
    row.places,
    COMPACT_PLACE_COUNT,
  );

  return (
    <div className={cn("pt-4 first:pt-0", isMissing(row) && "step-back")}>
      <dt className="flex min-w-0 items-center gap-2 font-extrabold">
        {row.names.some((name) => name.cover) ? (
          <RowCovers names={row.names} />
        ) : null}
        <RowNames names={row.names} />
      </dt>
      <dd className="mt-1.5 flex min-w-0 flex-col gap-1.5">
        {isMissing(row) ? (
          <RowMissing row={row} />
        ) : (
          <RowWays
            row={row}
            /* With no places to read, a way's general description stands in. */
            describe={(way) => (row.places.length ? way.note : way.detail)}
          />
        )}
        {shown.length ? (
          <ul className="mt-1 flex flex-col gap-1">
            {shown.map((place, index) => {
              const { className, ...placeProps } = getPlaceProps(index);

              return (
                <li
                  key={place.key}
                  {...placeProps}
                  className={cn("text-13 leading-snug", className)}
                >
                  <FactRow
                    facts={[
                      <span key="place" className="font-bold">
                        {place.label}
                      </span>,
                      <PlaceWays key="ways" ways={place.ways} />,
                    ]}
                  />
                </li>
              );
            })}
          </ul>
        ) : null}
        {isCut ? <ShowAllPlaces row={row} onShowAll={showAll} /> : null}
        <WhereToFindMap pokemon={pokemon} row={row} />
      </dd>
    </div>
  );
};

/*
 * v3's Where to find, for the whole generation: one row per game of each
 * group with its box, or one for both when they read the same, then that
 * group's expansions. A row whose games' map is drawn ends in See on the
 * map. A computer names the games without it in one last line. A phone (`compact`) leads with the group the entry is read in and
 * folds the others.
 */
export const PokemonDetailAvailabilityCard = ({
  compact = false,
  groups,
  layout,
  pokemon,
  scopeName,
}: PokemonDetailAvailabilityCardProps) => {
  const sharedGroups = groups
    .map((group) => ({
      isOpen: group.isOpen,
      rows: getPokemonDetailSharedWhereToFindRows(group.rows),
    }))
    .filter((group) => group.rows.length);

  if (!compact) {
    const wideGroups = sharedGroups.map(({ rows }) => {
      const found = rows.filter((row) => !isMissing(row));
      const isExpansionOnly =
        found.length > 0 &&
        !found.some((row) => row.names.some((name) => name.cover));

      /* Only an expansion has it: its games stay over it, saying so. */
      return isExpansionOnly
        ? { found: rows, missing: [] }
        : { found, missing: rows.filter(isMissing) };
    });
    const foundGroups = wideGroups
      .map((group) => group.found)
      .filter((rows) => rows.length);
    const missingNames = wideGroups
      .flatMap((group) => group.missing)
      .flatMap((row) => row.names.map((name) => name.label));

    return (
      <DetailSectionCard
        id="where-to-find"
        title="Where to find"
        aside={scopeName}
      >
        {foundGroups.length ? (
          <GameGroups
            groups={foundGroups.map((rows) => ({
              key: rows[0]!.key,
              rows: rows.map((row) => (
                <WideWhereToFindRow key={row.key} pokemon={pokemon} row={row} />
              )),
            }))}
          />
        ) : (
          <WhereToFindMissing scopeName={scopeName} />
        )}
        {foundGroups.length && missingNames.length ? (
          <p className="copy-note text-ink-2 border-line mt-4 border-t pt-4">
            Not in {missingGames.format(missingNames)}
          </p>
        ) : null}
      </DetailSectionCard>
    );
  }

  const openGroups = sharedGroups.filter((group) => group.isOpen);
  /* With nothing in the open group there is nothing to lead with: show all. */
  const isFolding = openGroups.length > 0;
  const shownGroups = isFolding ? openGroups : sharedGroups;
  const otherGroups = isFolding
    ? sharedGroups.filter((group) => !group.isOpen)
    : [];
  const rows = shownGroups.flatMap((group) => group.rows);
  const toGameGroups = (list: typeof sharedGroups) =>
    list.map((group) => ({
      key: group.rows[0]!.key,
      rows: group.rows.map((row) => (
        <CompactWhereToFindRow key={row.key} pokemon={pokemon} row={row} />
      )),
    }));

  return (
    <DetailSectionCard
      id="where-to-find"
      title="Where to find"
      aside={scopeName}
      layout={layout}
      summary={
        <FactRow
          wrap={false}
          facts={
            getPokemonDetailWhereToFindSummary(rows) ?? ["Not recorded yet"]
          }
        />
      }
    >
      {rows.length ? (
        <GameGroups groups={toGameGroups(shownGroups)} />
      ) : (
        <WhereToFindMissing scopeName={scopeName} />
      )}
      {otherGroups.length ? (
        <FoldSection
          id={OTHER_GAMES_PANEL_ID}
          label={`Other ${scopeName} games`}
          className="mt-3"
        >
          <GameGroups groups={toGameGroups(otherGroups)} />
        </FoldSection>
      ) : null}
    </DetailSectionCard>
  );
};

/*
 * One block for each group of games (Sword and Shield with The Isle of
 * Armor and The Crown Tundra): an expansion is part of its games, never a
 * game of its own, so the thin line falls between groups only.
 */
const GameGroups = ({
  groups,
}: {
  groups: { key: string; rows: ReactNode[] }[];
}) => (
  <div className="divide-line divide-y">
    {groups.map((group) => (
      <dl key={group.key} className="py-4 first:pt-0 last:pb-0">
        {group.rows}
      </dl>
    ))}
  </div>
);

const WhereToFindMissing = ({ scopeName }: { scopeName: string }) => (
  <p className="copy-note text-ink-2">
    {`Where to find it in ${scopeName} isn't recorded yet.`}
  </p>
);

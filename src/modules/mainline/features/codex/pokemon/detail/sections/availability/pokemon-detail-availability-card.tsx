"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { Link } from "@/shared/components/actions/link";

import {
  getPokemonDetailCompactWhereToFindRows,
  getPokemonDetailWhereToFindSummary,
  type PokemonDetailWhereToFindCompactRow,
  type PokemonDetailWhereToFindPlace,
  type PokemonDetailWhereToFindRow,
  type PokemonDetailWhereToFindWay,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import { PokemonDetailWhereMapSheet } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-where-map-sheet";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { FoldSection } from "@/shared/components/surfaces/fold";
import { TextLink } from "@/shared/components/actions/text-link";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* A phone lists a row's first places until Show all, unless one more is all. */
const COMPACT_PLACE_COUNT = 2;

const OTHER_GAMES_PANEL_ID = "where-to-find-other-games";

type PokemonDetailAvailabilityCardProps = {
  /*
   * A phone: the group the entry is read in shows, its versions as one row
   * when they read the same, each row's first places with Show all, and the
   * generation's other games fold under one line. The card stays short, so
   * what follows it stays near.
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
  /* Whose places a game's map shows: "Abra". */
  pokemonName: string;
  /* What it is read in, as in "Generation VIII". */
  scopeName: string;
};

const rowLinkClassName =
  "hover:text-link focus-ring rounded-xs underline-offset-4 hover:underline";

/* A row's ways, or that the game doesn't have it, then where it is met. */
const WhereToFindWays = ({
  besidePlaces = false,
  missingLabel,
  placeToFocus,
  places,
  placesEnd,
  ways,
}: {
  /*
   * A phone's places say how and where: beside them a way met there
   * (`saidByPlaces`) goes unnamed, and any other keeps only this game's own
   * note (`noteBesidePlaces`), never its general description.
   */
  besidePlaces?: boolean;
  missingLabel: string;
  /* The first place Show all adds, which takes the focus Show all leaves. */
  placeToFocus?: { index: number; ref: RefObject<HTMLLIElement | null> };
  places: PokemonDetailWhereToFindPlace[];
  /* Under the places: a phone's Show all, then the game's See on the map. */
  placesEnd?: ReactNode;
  ways: PokemonDetailWhereToFindWay[];
}) => (
  <>
    {ways.length || places.length ? (
      ways.map((way) => {
        const detail = besidePlaces ? way.noteBesidePlaces : way.detail;

        if (besidePlaces && way.saidByPlaces) {
          return null;
        }

        return (
          <span key={way.key} className="block">
            <span className="block font-bold">{way.label}</span>
            {detail ? (
              <span className="text-13 text-ink-2 block">{detail}</span>
            ) : null}
          </span>
        );
      })
    ) : (
      <span className="text-ink-2 font-semibold">{missingLabel}</span>
    )}
    {places.length ? (
      <ul className="mt-1 flex flex-col gap-1">
        {places.map((place, index) => (
          <li
            key={place.key}
            ref={index === placeToFocus?.index ? placeToFocus.ref : undefined}
            tabIndex={index === placeToFocus?.index ? -1 : undefined}
            className={cn(
              "text-13 leading-snug",
              index === placeToFocus?.index && "focus-ring rounded-xs",
            )}
          >
            <FactRow
              facts={[
                <span key="place" className="font-bold">
                  {place.label}
                </span>,
                <FactRow
                  key="ways"
                  divide="line"
                  className="text-ink-2"
                  facts={place.ways}
                />,
              ]}
            />
          </li>
        ))}
      </ul>
    ) : null}
    {placesEnd}
  </>
);

/* A game's See on the map, when its map is drawn and a place of its is on it. */
const WhereToFindMap = ({
  gameName,
  pokemonName,
  row,
}: {
  gameName: string;
  pokemonName: string;
  row: Pick<PokemonDetailWhereToFindRow, "map" | "places">;
}) =>
  row.map ? (
    <PokemonDetailWhereMapSheet
      gameName={gameName}
      map={row.map}
      places={row.places}
      pokemonName={pokemonName}
    />
  ) : null;

const WhereToFindRow = ({
  pokemonName,
  row,
}: {
  pokemonName: string;
  row: PokemonDetailWhereToFindRow;
}) => (
  <div
    className={cn(
      "grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 pt-4 first:pt-0 sm:grid-cols-[3rem_220px_minmax(0,1fr)] sm:gap-x-4",
      /* A game it isn't in steps back, as the other version's exclusives do. */
      !row.ways.length && !row.places.length && "step-back",
    )}
  >
    <span aria-hidden className="row-span-2 flex justify-center sm:row-span-1">
      {row.cover ? (
        <GameCover
          alt=""
          coverImageUrl={row.cover.coverImageUrl}
          gameName={row.cover.gameName}
          gameSlug={row.cover.gameSlug}
          size="row"
        />
      ) : null}
    </span>
    <dt className="min-w-0 font-extrabold sm:pt-2">
      {row.href ? (
        <Link href={row.href} className={rowLinkClassName}>
          {row.label}
        </Link>
      ) : (
        row.label
      )}
    </dt>
    <dd className="flex min-w-0 flex-col gap-1.5 sm:pt-2">
      <WhereToFindWays
        missingLabel={row.missingLabel}
        places={row.places}
        placesEnd={
          <WhereToFindMap
            gameName={row.label}
            pokemonName={pokemonName}
            row={row}
          />
        }
        ways={row.ways}
      />
    </dd>
  </div>
);

/*
 * A phone's row: the games' boxes small beside their names, then the ways
 * and the places across the card, so a place keeps to one line.
 */
const CompactWhereToFindRow = ({
  pokemonName,
  row,
}: {
  pokemonName: string;
  row: PokemonDetailWhereToFindCompactRow;
}) => {
  const [showAllPlaces, setShowAllPlaces] = useState(false);
  const firstAddedPlaceRef = useRef<HTMLLIElement>(null);
  const isCut = !showAllPlaces && row.places.length > COMPACT_PLACE_COUNT + 1;
  const covers = row.names.flatMap((name) => (name.cover ? [name.cover] : []));
  const label = row.names.map((name) => name.label).join(" and ");

  /* Show all leaves the page once tapped: the focus goes on to what it added. */
  useEffect(() => {
    if (showAllPlaces) {
      firstAddedPlaceRef.current?.focus({ preventScroll: true });
    }
  }, [showAllPlaces]);

  return (
    <div
      className={cn(
        "pt-4 first:pt-0",
        !row.ways.length && !row.places.length && "step-back",
      )}
    >
      <dt className="flex min-w-0 items-center gap-2 font-extrabold">
        {covers.length ? (
          <span aria-hidden className="flex shrink-0 items-center gap-1">
            {covers.map((cover) => (
              <GameCover
                key={cover.gameSlug}
                alt=""
                coverImageUrl={cover.coverImageUrl}
                gameName={cover.gameName}
                gameSlug={cover.gameSlug}
                size="option"
              />
            ))}
          </span>
        ) : null}
        <span className="min-w-0">
          {row.names.map((name, index) => (
            <Fragment key={name.label}>
              {index ? " and " : null}
              {name.href ? (
                <Link href={name.href} className={rowLinkClassName}>
                  {name.label}
                </Link>
              ) : (
                name.label
              )}
            </Fragment>
          ))}
        </span>
      </dt>
      <dd className="mt-1.5 flex min-w-0 flex-col gap-1.5">
        <WhereToFindWays
          besidePlaces={row.places.length > 0}
          missingLabel={row.missingLabel}
          placeToFocus={
            showAllPlaces
              ? { index: COMPACT_PLACE_COUNT, ref: firstAddedPlaceRef }
              : undefined
          }
          places={isCut ? row.places.slice(0, COMPACT_PLACE_COUNT) : row.places}
          placesEnd={
            <>
              {isCut ? (
                <TextLink
                  standalone
                  /* A line among the places: its 44px tap reaches past it. */
                  className="-my-3 self-start"
                  onClick={() => setShowAllPlaces(true)}
                >
                  Show all {row.places.length} places
                  <span className="sr-only"> in {label}</span>
                </TextLink>
              ) : null}
              <WhereToFindMap
                gameName={label}
                pokemonName={pokemonName}
                row={row}
              />
            </>
          }
          ways={row.ways}
        />
      </dd>
    </div>
  );
};

/*
 * v3's Where to find, for the whole generation: one row per game of each
 * group with its box, then that group's expansions. A phone (`compact`)
 * leads with the group the entry is read in and folds the others.
 */
export const PokemonDetailAvailabilityCard = ({
  compact = false,
  groups,
  layout,
  pokemonName,
  scopeName,
}: PokemonDetailAvailabilityCardProps) => {
  if (!compact) {
    const blocks = getGameBlocks(
      groups.map((group) => group.rows),
      (row) => row.cover !== null,
    );

    return (
      <DetailSectionCard
        id="where-to-find"
        title="Where to find"
        aside={scopeName}
      >
        {blocks.length ? (
          <GameBlocks
            blocks={blocks.map((rows) => ({
              key: rows[0]!.key,
              rows: rows.map((row) => (
                <WhereToFindRow
                  key={row.key}
                  pokemonName={pokemonName}
                  row={row}
                />
              )),
            }))}
          />
        ) : (
          <WhereToFindMissing scopeName={scopeName} />
        )}
      </DetailSectionCard>
    );
  }

  const compactGroups = groups
    .map((group) => ({
      isOpen: group.isOpen,
      rows: getPokemonDetailCompactWhereToFindRows(group.rows),
    }))
    .filter((group) => group.rows.length);
  const openGroups = compactGroups.filter((group) => group.isOpen);
  /* With nothing in the open group there is nothing to lead with: show all. */
  const isFolding = openGroups.length > 0;
  const shownGroups = isFolding ? openGroups : compactGroups;
  const otherGroups = isFolding
    ? compactGroups.filter((group) => !group.isOpen)
    : [];
  const rows = shownGroups.flatMap((group) => group.rows);
  const toGameBlocks = (list: typeof compactGroups) => (
    <GameBlocks
      blocks={getGameBlocks(
        list.map((group) => group.rows),
        (row) => row.names.some((name) => name.cover),
      ).map((blockRows) => ({
        key: blockRows[0]!.key,
        rows: blockRows.map((row) => (
          <CompactWhereToFindRow
            key={row.key}
            pokemonName={pokemonName}
            row={row}
          />
        )),
      }))}
    />
  );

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
        toGameBlocks(shownGroups)
      ) : (
        <WhereToFindMissing scopeName={scopeName} />
      )}
      {otherGroups.length ? (
        <FoldSection
          id={OTHER_GAMES_PANEL_ID}
          label={`Other ${scopeName} games`}
          className="mt-3"
        >
          {toGameBlocks(otherGroups)}
        </FoldSection>
      ) : null}
    </DetailSectionCard>
  );
};

/*
 * The rows in blocks, a thin line between them: every game is a block, so
 * where one game's places end and the next one's begin is never a guess
 * (Red, Blue and Yellow are three). An expansion is part of its games,
 * never a game of its own: it stays in their block (Sword and Shield with
 * The Isle of Armor and The Crown Tundra), and when the games stand as rows
 * of their own, the expansions they share are one block after them.
 */
const getGameBlocks = <Row,>(
  groups: Row[][],
  isGame: (row: Row) => boolean,
): Row[][] =>
  groups.flatMap((rows) => {
    const games = rows.filter(isGame);

    if (games.length <= 1) {
      return rows.length ? [rows] : [];
    }

    const expansions = rows.filter((row) => !isGame(row));

    return [
      ...games.map((game) => [game]),
      ...(expansions.length ? [expansions] : []),
    ];
  });

const GameBlocks = ({
  blocks,
}: {
  blocks: { key: string; rows: ReactNode[] }[];
}) => (
  <div className="divide-line divide-y">
    {blocks.map((block) => (
      <dl key={block.key} className="py-4 first:pt-0 last:pb-0">
        {block.rows}
      </dl>
    ))}
  </div>
);

const WhereToFindMissing = ({ scopeName }: { scopeName: string }) => (
  <p className="copy-note text-ink-2">
    {`Where to find it in ${scopeName} isn't recorded yet.`}
  </p>
);

"use client";

import { useMemo, useState } from "react";

import type {
  PokemonDetailWhereToFindPlace,
  PokemonDetailWhereToFindPlaceWay,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import {
  RegionMap,
  type RegionMapPlaceView,
} from "@/modules/reference/features/maps/components/region-map";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getDrawnMapSlugs } from "@/modules/reference/features/maps/data/region-map-drawing";
import { getRegionMapPlaceNames } from "@/modules/reference/features/maps/data/region-maps";
import type { RegionMap as RegionMapData } from "@/modules/reference/features/maps/types";
import {
  AppIcon,
  appIcons,
  getWayIcon,
} from "@/shared/components/labels/app-icon";
import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

/* Whose places the map shows: its name and its small picture head the sheet. */
export type PokemonDetailWhereMapPokemon = {
  imageUrl: string | null;
  name: string;
  typeSlug: PokemonTypeSlug | null;
};

type PokemonDetailWhereMapSheetProps = {
  /* The game, or the games that read the same: "Yellow", "Red and Blue". */
  gameName: string;
  map: RegionMapData;
  /* Where it is met in the game, in story order. */
  places: PokemonDetailWhereToFindPlace[];
  pokemon: PokemonDetailWhereMapPokemon;
};

/*
 * A place of the list with the places it is drawn as: itself, a tower its
 * town, an Underground Path both of its routes. Empty when it is not on the map.
 */
type WherePlace = {
  drawnSlugs: string[];
  place: PokemonDetailWhereToFindPlace;
};

/* One way it is met in the game, with each place it is met that way. */
type WhereWay = {
  name: string;
  order: number;
  places: (WherePlace & { find: PokemonDetailWhereToFindPlaceWay })[];
  slug: string;
};

const getChipId = (
  place: PokemonDetailWhereToFindPlace,
  find: PokemonDetailWhereToFindPlaceWay,
) => `where-map-${place.key}-${find.key}`;

/*
 * A place's tip on the map: its name and, where the Pokémon is found, each
 * way it is met there with its level, and the place inside it that holds it.
 */
const WherePlaceTip = ({
  found,
  name,
}: {
  found: WherePlace[];
  name: string;
}) => (
  <TipCard width="fit">
    <TipHead name={name} />
    {found.length ? (
      <TipBody>
        <TipRows>
          {found.flatMap(({ drawnSlugs, place }) =>
            place.finds.map((find) => (
              <TipRow
                key={`${place.key}-${find.key}`}
                detail={find.facts.join(", ")}
                name={
                  drawnSlugs.includes(place.slug)
                    ? find.name
                    : `${find.name} in ${place.label}`
                }
              />
            )),
          )}
        </TipRows>
      </TipBody>
    ) : null}
  </TipCard>
);

/*
 * The map and, under it, the places by how the Pokémon is met there: each
 * way once, in the ways' order, with its icon and its places as chips that
 * say the level (and a price). The chips are the count, so no number is said. Picking a chip shows its place on the map in the action red and
 * moves the map to it, and picking a lit place on the map marks its chips.
 */
const WhereMap = ({
  label,
  map,
  places,
}: {
  label: string;
  map: RegionMapData;
  places: PokemonDetailWhereToFindPlace[];
}) => {
  /* A place picked on the map, or in the list its own slug. */
  const [pickedSlug, setPickedSlug] = useState<string | null>(null);
  const pickedSlugs = pickedSlug ? getDrawnMapSlugs(map, pickedSlug) : [];
  /* Under the mouse in the list: shown on the map without being picked. */
  const [pointedSlug, setPointedSlug] = useState<string | null>(null);
  /* Picked in the list, so the map moves to it. */
  const [shownSlug, setShownSlug] = useState<string | null>(null);
  const wherePlaces = useMemo<WherePlace[]>(
    () =>
      places.map((place) => ({
        drawnSlugs: getDrawnMapSlugs(map, place.slug),
        place,
      })),
    [map, places],
  );
  const litSlugs = useMemo(
    () => new Set(wherePlaces.flatMap(({ drawnSlugs }) => drawnSlugs)),
    [wherePlaces],
  );
  const mapPlaces = useMemo<RegionMapPlaceView[]>(
    () =>
      getRegionMapPlaceNames(map).map(({ name, slug }) => ({
        name,
        tip: (
          <WherePlaceTip
            found={wherePlaces.filter(({ drawnSlugs }) =>
              drawnSlugs.includes(slug),
            )}
            name={name}
          />
        ),
        /* Only where it is found opens something here. */
        plain: !litSlugs.has(slug),
        slug,
        /* What it is found in there, when that isn't the town itself. */
        tags: wherePlaces
          .filter(
            ({ drawnSlugs, place }) =>
              drawnSlugs.includes(slug) && place.slug !== slug,
          )
          .map(({ place }) => ({ key: place.key, label: place.label })),
        walked: false,
      })),
    [litSlugs, map, wherePlaces],
  );

  const ways = useMemo(() => {
    const bySlug = new Map<string, WhereWay>();

    for (const entry of wherePlaces) {
      for (const find of entry.place.finds) {
        const way = bySlug.get(find.slug) ?? {
          name: find.name,
          order: find.order,
          places: [],
          slug: find.slug,
        };

        way.places.push({ ...entry, find });
        bySlug.set(find.slug, way);
      }
    }

    /* The ways' own order, so the rods stand together. */
    return [...bySlug.values()].sort(
      (first, second) => first.order - second.order,
    );
  }, [wherePlaces]);

  const pickOnMap = (slug: string) => {
    const next = pickedSlugs.includes(slug) ? null : slug;
    const first = ways
      .flatMap((way) => way.places)
      .find(({ drawnSlugs }) => next !== null && drawnSlugs.includes(next));

    setPickedSlug(next);
    setShownSlug(null);

    if (first) {
      document
        .getElementById(getChipId(first.place, first.find))
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <RegionMap
        label={label}
        litSlugs={litSlugs}
        map={map}
        onPlaceSelect={pickOnMap}
        places={mapPlaces}
        pointedSlug={pointedSlug}
        selectedSlug={pickedSlug}
        shownSlug={shownSlug}
      />
      {ways.map((way) => (
        <SheetSection
          key={way.slug}
          className="gap-2"
          title={
            <span className="inline-flex items-baseline gap-2">
              <AppIcon className="self-center" icon={getWayIcon(way.slug)} />
              {way.name}
            </span>
          }
        >
          <ul className="flex flex-wrap gap-2">
            {way.places.map(({ drawnSlugs, find, place }) => {
              const pressed = drawnSlugs.some((slug) =>
                pickedSlugs.includes(slug),
              );

              return (
                <li key={`${place.key}-${find.key}`}>
                  {drawnSlugs.length ? (
                    <ChoiceChip
                      id={getChipId(place, find)}
                      pressed={pressed}
                      onClick={() => {
                        const next = pressed ? null : place.slug;

                        setPickedSlug(next);
                        setShownSlug(next);
                      }}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") {
                          setPointedSlug(place.slug);
                        }
                      }}
                      onPointerLeave={() => setPointedSlug(null)}
                    >
                      {place.label}
                      <FactRow className="opacity-70" facts={find.facts} />
                    </ChoiceChip>
                  ) : (
                    <Badge size="md">
                      {place.label}
                      <FactRow className="opacity-70" facts={find.facts} />
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
        </SheetSection>
      ))}
    </div>
  );
};

/*
 * A game's "See on the map" in the Codex's Where to find (#109): a button
 * that opens the game's map in a sheet, with every place the Pokémon is
 * found lit and listed under it by how it is met. The Pokémon's small
 * picture stands beside the title, so the sheet says whose places these are
 * at a glance. The map is drawn only once the sheet opens.
 */
export const PokemonDetailWhereMapSheet = ({
  gameName,
  map,
  places,
  pokemon,
}: PokemonDetailWhereMapSheetProps) => (
  <OverlaySheet
    size="xl"
    title={`${pokemon.name} in ${gameName}`}
    description="The lit places are where it is found. Pick one below to see it on the map."
    head={(title) => (
      <div className="flex items-center gap-3">
        <PokemonAvatar
          decorative
          noTip="subject"
          className="size-12 shrink-0"
          imageUrl={pokemon.imageUrl}
          name={pokemon.name}
          typeSlugs={[pokemon.typeSlug]}
        />
        {title}
      </div>
    )}
    /* A picture and a title: short, so it stays beside the close. */
    headPinned
    trigger={
      <Button variant="secondary" className="mt-1.5 self-start">
        <AppIcon icon={appIcons.views.display.map} />
        See on the map
        <span className="sr-only"> where it is found in {gameName}</span>
      </Button>
    }
  >
    <WhereMap
      label={`${pokemon.name} in ${gameName}, ${map.name} map`}
      map={map}
      places={places}
    />
  </OverlaySheet>
);

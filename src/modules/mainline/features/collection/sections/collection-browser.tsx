"use client";

import { tourTarget } from "@/config/tour";
import { formatPlayCount } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import { useMemo, useState, type ReactNode } from "react";

import { CollectionFilterBand } from "@/modules/mainline/features/collection/components/collection-filter-band";
import {
  collectionKindLabels,
  collectionSortLabels,
  countActiveCollectionFilters,
  countCollectionKinds,
  defaultCollectionFilters,
  filterAndSortCollection,
  hasActiveCollectionFilters,
  type CollectionFilters,
  type CollectionKind,
  type CollectionSort,
} from "@/modules/mainline/features/collection/data/collection-browse-model";
import {
  getTrainerFamilyEntries,
  type TrainerPokemonEntry,
  type TrainerPokemonType,
} from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { TrainerSpeciesSheet } from "@/modules/mainline/shared/components/trainer-species-sheet";
import { formatNationalNumber } from "@/modules/mainline/shared/utils/trainer-pokemon-display";
import {
  collectorCardGridClassName,
  PokemonCollectorCard,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import type { SpeciesGeneration } from "@/modules/reference/features/pokemon/data/species-generations";
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { EmptyState } from "@/shared/components/surfaces/empty-state";

type CollectionBrowserProps = {
  entries: TrainerPokemonEntry[];
  /* Every generation, for the Generation filter. */
  generations: SpeciesGeneration[];
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  /* Opens on one species' sheet, as Statistics' old friends link here. */
  initialSpeciesSlug?: string | null;
  types: TrainerPokemonType[];
  /* The views switch, under the head. */
  viewSwitch: ReactNode;
};

const kindOrder: CollectionKind[] = ["all", "team", "many", "shiny"];
const sortOrder: CollectionSort[] = ["used", "dex", "recent"];

/*
 * The Collection's Pokémon: the views switch, a toolbar (search, what to
 * show, the generation, the order), the type dots, and every species as
 * its card with its number and its Play count on top, opening its sheet.
 */
export const CollectionBrowser = ({
  entries,
  generations,
  head,
  initialSpeciesSlug,
  types,
  viewSwitch,
}: CollectionBrowserProps) => {
  const [filters, setFilters] = useState<CollectionFilters>(
    defaultCollectionFilters,
  );
  const [openSpeciesId, setOpenSpeciesId] = useState<number | null>(
    () =>
      entries.find((entry) => entry.speciesSlug === initialSpeciesSlug)
        ?.speciesId ?? null,
  );
  const counts = useMemo(() => countCollectionKinds(entries), [entries]);
  const shown = useMemo(
    () => filterAndSortCollection(entries, filters, generations),
    [entries, filters, generations],
  );
  const openEntry =
    entries.find((entry) => entry.speciesId === openSpeciesId) ?? null;
  const update = (next: Partial<CollectionFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
  };
  const resetList = () => {
    setFilters(defaultCollectionFilters);
  };

  return (
    <>
      <CollectionFilterBand
        activeCount={countActiveCollectionFilters(filters)}
        defaults={defaultCollectionFilters}
        filters={filters}
        generations={generations}
        hasFilters={hasActiveCollectionFilters(filters)}
        head={head}
        idPrefix="collection"
        kinds={kindOrder.map((kind) => ({
          count: counts[kind],
          label: collectionKindLabels[kind],
          value: kind,
        }))}
        listName="your Pokémon"
        noun="Pokémon"
        onChange={update}
        onReset={resetList}
        shownCount={shown.length}
        sorts={sortOrder.map((sort) => ({
          label: collectionSortLabels[sort],
          value: sort,
        }))}
        totalCount={entries.length}
        types={types}
        viewSwitch={viewSwitch}
      />

      <section aria-label="Your Pokémon" className="flex flex-col gap-4">
        {shown.length ? (
          <ul
            className={collectorCardGridClassName}
            {...tourTarget("collection-card")}
          >
            {shown.map((entry) => (
              <li key={entry.speciesId} className="min-w-0">
                <PokemonCollectorCard
                  imageUrl={entry.imageUrl}
                  name={entry.name}
                  number={formatNationalNumber(entry.nationalNumber)}
                  count={formatPlayCount(entry.playIds.length)}
                  shiny={entry.shiny}
                  types={entry.types}
                  selected={openSpeciesId === entry.speciesId}
                  detail="See its Plays"
                  onClick={() => setOpenSpeciesId(entry.speciesId)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            variant="no-match"
            title="No Pokémon match."
            action={<ResetListButton onClick={resetList} />}
          />
        )}

        <TrainerSpeciesSheet
          entry={openEntry}
          family={openEntry ? getTrainerFamilyEntries(entries, openEntry) : []}
          onOpenSpecies={(relative) => setOpenSpeciesId(relative.speciesId)}
          onOpenChange={(open) => {
            if (!open) setOpenSpeciesId(null);
          }}
        />
      </section>
    </>
  );
};

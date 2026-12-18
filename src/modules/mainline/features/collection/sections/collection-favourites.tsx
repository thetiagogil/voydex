"use client";

import { ScrollReveal } from "@/shared/components/scroll-reveal";
import { useMemo, useState, type ReactNode } from "react";

import { CollectionFilterBand } from "@/modules/mainline/features/collection/components/collection-filter-band";
import {
  countActiveFavouriteFilters,
  countFavouriteKinds,
  defaultFavouriteFilters,
  favouriteKindLabels,
  favouriteSortLabels,
  filterAndSortFavourites,
  hasActiveFavouriteFilters,
  type FavouriteFilters,
  type FavouriteKind,
  type FavouriteSort,
} from "@/modules/mainline/features/collection/data/favourite-pokemon-browse-model";
import {
  findOpenFavourite,
  getFavouriteSheetEntry,
  type FavouritePokemon,
} from "@/modules/mainline/shared/data/favourite-pokemon-model";
import {
  getTrainerFamilyEntries,
  type TrainerPokemonEntry,
  type TrainerPokemonType,
} from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { FavouritePokemonCard } from "@/modules/mainline/shared/components/favourite-pokemon-card";
import { TrainerSpeciesSheet } from "@/modules/mainline/shared/components/trainer-species-sheet";
import { collectorCardGridClassName } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import type { SpeciesGeneration } from "@/modules/reference/features/pokemon/data/species-generations";
import { EmptyState } from "@/shared/components/empty-state";
import { ResetListButton } from "@/shared/components/reset-list-button";

type CollectionFavouritesProps = {
  /* The Collection's Pokémon, for the sheet's evolution family. */
  entries: TrainerPokemonEntry[];
  favourites: FavouritePokemon[];
  /* Every generation, for the Generation filter. */
  generations: SpeciesGeneration[];
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  types: TrainerPokemonType[];
  /* The views switch, under the head. */
  viewSwitch: ReactNode;
};

const kindOrder: FavouriteKind[] = ["all", "owned", "waiting"];
const sortOrder: FavouriteSort[] = ["recent", "dex", "used"];

/*
 * Collection's Favourites: every Pokémon you hearted in the Codex, newest
 * first, under the same toolbar as the Pokémon view. Every one opens its
 * sheet: one that has joined your teams with its Plays, one that hasn't yet
 * (the same card in white, at "0 Plays") saying it has no Plays yet.
 */
export const CollectionFavourites = ({
  entries,
  favourites,
  generations,
  head,
  types,
  viewSwitch,
}: CollectionFavouritesProps) => {
  const [filters, setFilters] = useState<FavouriteFilters>(
    defaultFavouriteFilters,
  );
  /*
   * The sheet is the species'; the hearted form that opened it is the one
   * picked (two forms of one species are two favourites).
   */
  const [open, setOpen] = useState<{
    formId: number | null;
    speciesId: number;
  } | null>(null);
  const counts = useMemo(() => countFavouriteKinds(favourites), [favourites]);
  const shown = useMemo(
    () => filterAndSortFavourites(favourites, filters, generations),
    [favourites, filters, generations],
  );
  const openFavourite = findOpenFavourite(favourites, open);
  const openEntry =
    entries.find((entry) => entry.speciesId === open?.speciesId) ??
    (openFavourite ? getFavouriteSheetEntry(openFavourite) : null);
  const resetList = () => {
    setFilters(defaultFavouriteFilters);
  };

  return (
    <>
      <CollectionFilterBand
        activeCount={countActiveFavouriteFilters(filters)}
        defaults={defaultFavouriteFilters}
        filters={filters}
        generations={generations}
        hasFilters={hasActiveFavouriteFilters(filters)}
        head={head}
        idPrefix="favourites"
        kinds={kindOrder.map((kind) => ({
          count: counts[kind],
          label: favouriteKindLabels[kind],
          value: kind,
        }))}
        listName="your favourites"
        noun="Pokémon"
        onChange={(next) => setFilters((current) => ({ ...current, ...next }))}
        onReset={resetList}
        shownCount={shown.length}
        sorts={sortOrder.map((sort) => ({
          label: favouriteSortLabels[sort],
          value: sort,
        }))}
        totalCount={favourites.length}
        types={types}
        viewSwitch={viewSwitch}
      />

      <section aria-label="Your favourites" className="flex flex-col gap-4">
        {shown.length ? (
          <ScrollReveal as="ul" className={collectorCardGridClassName}>
            {shown.map((favourite) => (
              <li key={favourite.formId} className="min-w-0">
                <FavouritePokemonCard
                  favourite={favourite}
                  selected={open?.formId === favourite.formId}
                  onOpen={(entry) =>
                    setOpen({
                      formId: favourite.formId,
                      speciesId: entry.speciesId,
                    })
                  }
                />
              </li>
            ))}
          </ScrollReveal>
        ) : (
          <EmptyState
            variant="bare"
            title="Nothing matches."
            action={<ResetListButton onClick={resetList} />}
          />
        )}

        <TrainerSpeciesSheet
          codexHref={
            open?.formId === openFavourite?.formId
              ? openFavourite?.codexHref
              : undefined
          }
          entry={openEntry}
          family={openEntry ? getTrainerFamilyEntries(entries, openEntry) : []}
          onOpenSpecies={(relative) =>
            setOpen({ formId: null, speciesId: relative.speciesId })
          }
          onOpenChange={(isOpen) => {
            if (!isOpen) setOpen(null);
          }}
        />
      </section>
    </>
  );
};

"use client";

import type { ReactNode } from "react";

import { PokemonTypeFilter } from "@/modules/reference/features/pokemon/components/pokemon-type-filter";
import type { SpeciesGeneration } from "@/modules/reference/features/pokemon/data/species-generations";
import type { TrainerPokemonType } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import {
  FilterSheetRow,
  FilterToolbar,
} from "@/shared/components/rows/filter-toolbar";
import { ListBand } from "@/shared/components/rows/list-filters";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";

/* What every Collection view filters by; `kind` and `sort` are each view's own. */
export type CollectionFilterValues<Kind extends string, Sort extends string> = {
  /* A generation's id, or "" for every generation. */
  generation: string;
  kind: Kind;
  query: string;
  sort: Sort;
  /* A type slug, or "" for every type; Pokémon lists only. */
  type?: string;
};

type CollectionFilterBandProps<Kind extends string, Sort extends string> = {
  activeCount: number;
  defaults: CollectionFilterValues<Kind, Sort>;
  filters: CollectionFilterValues<Kind, Sort>;
  /* Every generation, for the Generation filter. */
  generations: SpeciesGeneration[];
  /* Any filter or search set, beyond the order. */
  hasFilters: boolean;
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  /* Prefixes the controls' ids, one per list. */
  idPrefix: string;
  /* The Show choice, in order, with each one's count. */
  kinds: { count: number; label: string; value: Kind }[];
  /* "your Pokémon", "your games": the toolbar and search name it. */
  listName: string;
  /* What the list holds, as a plural noun: "Pokémon", "games". */
  noun: string;
  /* The same noun for one, when it differs: "game". */
  nounOne?: string;
  onChange: (next: Partial<CollectionFilterValues<Kind, Sort>>) => void;
  onReset: () => void;
  shownCount: number;
  sorts: { label: string; value: Sort }[];
  totalCount: number;
  /* The type dots, for a list of Pokémon; left out for games. */
  types?: TrainerPokemonType[];
  /* The views switch, between the head and the toolbar. */
  viewSwitch: ReactNode;
};

/*
 * The band over every Collection view: the head with its fold toggle, the
 * views switch, then, folded, one toolbar (search, Show, Generation, Sort,
 * and the type dots for Pokémon) and the results line. Pokémon, Favourites
 * and Games share it, so the three views match.
 */
export const CollectionFilterBand = <Kind extends string, Sort extends string>({
  activeCount,
  defaults,
  filters,
  generations,
  hasFilters,
  head,
  idPrefix,
  kinds,
  listName,
  noun,
  nounOne,
  onChange,
  onReset,
  shownCount,
  sorts,
  totalCount,
  types,
  viewSwitch,
}: CollectionFilterBandProps<Kind, Sort>) => {
  const defaultSortLabel =
    sorts.find((sort) => sort.value === defaults.sort)?.label ?? "";

  return (
    <ListBand
      hasActiveFilters={hasFilters}
      head={head}
      label={`Search and filter ${listName}`}
      results={{
        hasActiveFilters: hasFilters,
        isReordered: filters.sort !== defaults.sort,
        noun,
        nounOne,
        onReset,
        shownCount,
        totalCount,
      }}
      toolbar={(phone) => (
        <FilterToolbar
          ariaLabel={`Filter ${listName}`}
          bare={phone}
          className={phone ? undefined : "mt-5"}
          activeCount={activeCount}
          resultLabel={`Show ${shownCount} ${shownCount === 1 ? (nounOne ?? noun) : noun}`}
          search={
            <SearchControl
              id={`${idPrefix}-search`}
              ariaLabel={`Search ${listName}`}
              placeholder={`Search ${listName}`}
              value={filters.query}
              onValueChange={(query) => onChange({ query })}
            />
          }
          controls={(placement) => {
            const idPlace = placement === "line" ? "" : "sheet-";
            const generation = (
              <SelectControl
                id={`${idPrefix}-${idPlace}generation`}
                ariaLabel="Filter by generation"
                resetValue={defaults.generation}
                prefix={placement === "line" ? "Generation" : undefined}
                value={filters.generation}
                variant="ghost"
                placeholder="All generations"
                onValueChange={(generation) => onChange({ generation })}
                options={[
                  { label: "All generations", value: "" },
                  ...generations.map((each) => ({
                    label: each.name,
                    value: String(each.id),
                  })),
                ]}
              />
            );
            const sort = (
              <SelectControl
                id={`${idPrefix}-${idPlace}sort`}
                ariaLabel={`Sort ${listName}`}
                resetValue={defaults.sort}
                prefix={placement === "line" ? "Sort" : undefined}
                value={filters.sort}
                variant="ghost"
                placeholder={defaultSortLabel}
                onValueChange={(sort) => onChange({ sort: sort as Sort })}
                options={sorts}
              />
            );

            return placement === "line" ? (
              <>
                {generation}
                {sort}
              </>
            ) : (
              <>
                <FilterSheetRow
                  htmlFor={`${idPrefix}-sheet-generation`}
                  label="Generation"
                >
                  {generation}
                </FilterSheetRow>
                <FilterSheetRow htmlFor={`${idPrefix}-sheet-sort`} label="Sort">
                  {sort}
                </FilterSheetRow>
              </>
            );
          }}
          filters={(placement) => {
            const kind = (
              <SegmentedControl
                variant="segment"
                selectedTone="soft"
                ariaLabel="Show"
                value={filters.kind}
                onValueChange={(kind) => onChange({ kind })}
                options={kinds}
              />
            );

            return placement === "line" ? (
              kind
            ) : (
              <FilterSheetRow label="Show">{kind}</FilterSheetRow>
            );
          }}
          row={
            types
              ? (placement) => {
                  const type = (
                    <PokemonTypeFilter
                      types={types}
                      value={filters.type ?? ""}
                      onValueChange={(type) => onChange({ type })}
                    />
                  );

                  return placement === "line" ? (
                    type
                  ) : (
                    <FilterSheetRow label="Type">{type}</FilterSheetRow>
                  );
                }
              : undefined
          }
        />
      )}
    >
      {viewSwitch}
    </ListBand>
  );
};

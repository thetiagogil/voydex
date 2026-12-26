"use client";

import { useMemo, useState } from "react";

import {
  getFilteredPokemonDetailLearnsets,
  getPokemonDetailLearnsetMethodOptions,
  getPokemonDetailLearnsetOpeningMethod,
  POKEMON_DETAIL_LEARNSET_ALL_METHODS,
  type PokemonDetailLearnsetMethodFilter,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnset-table-model";
import { PokemonDetailLearnsetTable } from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnset-table";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import type { PokemonLearnsetSummary } from "@/modules/reference/types";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { FilterBarControls } from "@/shared/components/rows/filter-bar-controls";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { SelectControl } from "@/shared/components/fields/select-control";

/* One base group's learnset: the moves differ between a generation's games. */
export type PokemonDetailLearnsetGroup = {
  /* Shown but not offered: the Pokémon (or this form) isn't found there. */
  disabled: boolean;
  label: string;
  learnsets: PokemonLearnsetSummary[];
  slug: string;
  versionGroupId: number;
};

type PokemonDetailLearnsetsCardProps = {
  /* The generation's groups, in order; one alone has no switch. */
  groups: PokemonDetailLearnsetGroup[];
  /* The group the page's address names, picked first. */
  initialSlug: string;
  /*
   * `row` on a phone, where the entry lists its sections as rows that open:
   * the game is picked from a menu and the ways wrap, so nothing in the row
   * scrolls sideways.
   */
  layout?: DetailSectionLayout;
  /*
   * A phone: the table opens on the moves learned by level, the other ways
   * a tab away, instead of every move at once. All stays the last tab.
   */
  opensOnLevelUp?: boolean;
};

/*
 * v3's Learnset: the game switch in the head when the generation has several
 * groups (a switch on the page, every group's moves already here), then one
 * line of search and the how-it's-learned filter, then the table.
 */
export const PokemonDetailLearnsetsCard = ({
  groups,
  initialSlug,
  layout,
  opensOnLevelUp = false,
}: PokemonDetailLearnsetsCardProps) => {
  const isRow = layout === "row";
  const [groupSlug, setGroupSlug] = useState(initialSlug);
  const group =
    groups.find((candidate) => candidate.slug === groupSlug) ?? groups[0];
  const learnsets = useMemo(() => group?.learnsets ?? [], [group]);
  const scopeName = group?.label ?? "";
  const [query, setQuery] = useState("");
  /* Null until a tab is picked: the game's opening tab shows. */
  const [pickedMethod, setPickedMethod] =
    useState<PokemonDetailLearnsetMethodFilter | null>(null);
  const methodOptions = useMemo(() => {
    return getPokemonDetailLearnsetMethodOptions(learnsets, {
      allLast: opensOnLevelUp,
    });
  }, [learnsets, opensOnLevelUp]);
  /* A phone's closed row: the ways it learns moves in any of the games. */
  const ways = useMemo(
    () =>
      getPokemonDetailLearnsetMethodOptions(
        groups.flatMap((candidate) => candidate.learnsets),
      )
        .filter(({ value }) => value !== POKEMON_DETAIL_LEARNSET_ALL_METHODS)
        .map(({ label }) => label),
    [groups],
  );
  const method =
    pickedMethod ??
    (opensOnLevelUp
      ? getPokemonDetailLearnsetOpeningMethod(methodOptions)
      : POKEMON_DETAIL_LEARNSET_ALL_METHODS);
  const filteredLearnsets = useMemo(() => {
    return getFilteredPokemonDetailLearnsets({
      learnsets,
      method,
      query,
    });
  }, [learnsets, method, query]);

  const pickGroup = (slug: string) => {
    setGroupSlug(slug);
    /* A phone's search keeps looking through every move. */
    setPickedMethod(
      opensOnLevelUp && query.trim()
        ? POKEMON_DETAIL_LEARNSET_ALL_METHODS
        : null,
    );
  };

  return (
    <DetailSectionCard
      id="learnset"
      title="Learnset"
      aside={groups.length > 1 ? undefined : scopeName}
      headerClassName="flex-wrap [&>div:last-child]:max-w-full [&>div:last-child]:shrink"
      layout={layout}
      summary={
        ways.length ? (
          <FactRow divide="line" facts={ways} />
        ) : (
          "Not recorded yet"
        )
      }
      action={
        groups.length < 2 ? null : isRow ? (
          <SelectControl
            ariaLabel="Game"
            className="self-start"
            prefix="Game"
            size="sm"
            variant="paper"
            placeholder={scopeName}
            options={groups.map((candidate) => ({
              disabled: candidate.disabled,
              label: candidate.label,
              value: candidate.slug,
            }))}
            value={group?.slug ?? ""}
            onValueChange={pickGroup}
          />
        ) : (
          <SegmentedControl
            ariaLabel="Game"
            size="sm"
            variant="segment"
            selectedTone="strong"
            options={groups.map((candidate) => ({
              disabled: candidate.disabled,
              label: candidate.label,
              value: candidate.slug,
            }))}
            value={group?.slug ?? null}
            onValueChange={pickGroup}
          />
        )
      }
    >
      {learnsets.length ? (
        <>
          {/* The list's filter bar: its search and switch are 36px. */}
          <FilterBarControls>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <SearchControl
                value={query}
                onValueChange={(nextQuery) => {
                  /*
                   * On a phone a search starts on every move, not the open
                   * tab's alone; a tab picked after it narrows the search.
                   */
                  if (opensOnLevelUp && nextQuery.trim() && !query.trim()) {
                    setPickedMethod(POKEMON_DETAIL_LEARNSET_ALL_METHODS);
                  }

                  setQuery(nextQuery);
                }}
                placeholder="Search moves"
                ariaLabel="Search moves"
                className="min-w-0 flex-[1_1_100%] sm:flex-[1_1_220px]"
              />
              {isRow ? (
                /* Pills that wrap, with room between lines for a 44px tap. */
                <SegmentedControl
                  size="sm"
                  ariaLabel="Filter moves by how they're learned"
                  value={method}
                  onValueChange={setPickedMethod}
                  options={methodOptions}
                  className="gap-y-2"
                />
              ) : (
                <SegmentedControl
                  variant="segment"
                  selectedTone="soft"
                  ariaLabel="Filter moves by how they're learned"
                  value={method}
                  onValueChange={setPickedMethod}
                  options={methodOptions}
                />
              )}
            </div>
          </FilterBarControls>

          {query ? (
            <p aria-live="polite" className="copy-meta text-ink-2 mb-2">
              {filteredLearnsets.length} of {learnsets.length} moves match
            </p>
          ) : null}

          {filteredLearnsets.length ? (
            <PokemonDetailLearnsetTable
              learnsets={filteredLearnsets}
              versionGroupId={group?.versionGroupId ?? null}
            />
          ) : (
            <EmptyState variant="no-match" title="No moves match." />
          )}
        </>
      ) : (
        <p className="copy-note text-ink-2">
          {`The moves it learns in ${scopeName} aren't recorded yet.`}
        </p>
      )}
    </DetailSectionCard>
  );
};

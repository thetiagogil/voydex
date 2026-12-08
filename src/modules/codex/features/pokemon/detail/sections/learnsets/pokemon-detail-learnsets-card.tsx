"use client";

import { Badge } from "@/shared/components/ui/badge";
import { useMemo, useState } from "react";

import {
  formatPokemonDetailLearnsetValue,
  getFilteredPokemonDetailLearnsets,
  getPokemonDetailLearnsetAddedContentName,
  getPokemonDetailLearnsetMethodDetail,
  getPokemonDetailLearnsetMethodOptions,
  getPokemonDetailLearnsetOpeningMethod,
  POKEMON_DETAIL_LEARNSET_ALL_METHODS,
  type PokemonDetailLearnsetMethodFilter,
} from "@/modules/codex/features/pokemon/detail/sections/learnsets/pokemon-detail-learnset-table-model";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/detail-section-card";
import { MoveCategoryIcon } from "@/modules/reference/features/moves/components/move-category-icon";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { PokemonLearnsetSummary } from "@/modules/reference/types";
import { FilterBarControls } from "@/shared/components/filter-bar-controls";
import { SearchControl } from "@/shared/components/search-control";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { SelectControl } from "@/shared/components/select-control";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

/* One base group's learnset: the moves differ between a generation's games. */
export type PokemonDetailLearnsetGroup = {
  /* Shown but not offered: the Pokémon (or this form) isn't found there. */
  disabled: boolean;
  label: string;
  learnsets: PokemonLearnsetSummary[];
  slug: string;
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

/* On phones a row folds into v3's card: how on the left, the figures labelled. */
const figureCellClassName =
  "text-right font-bold tabular-nums max-md:p-0 max-md:text-left max-md:text-13 max-md:text-ink-2 max-md:before:mr-1 max-md:before:font-semibold max-md:before:text-ink-3 max-md:before:content-[attr(data-label)]";

/* What a cell shows when the move has no such value. */
const MissingValue = () => {
  return (
    <>
      <span aria-hidden>-</span>
      <span className="sr-only">None</span>
    </>
  );
};

const LearnsetRow = ({ learnset }: { learnset: PokemonLearnsetSummary }) => {
  const addedContentName = getPokemonDetailLearnsetAddedContentName(learnset);

  return (
    <TableRow className="max-md:relative max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-1.5 max-md:py-2.5 max-md:pl-16.5 max-md:hover:bg-transparent">
      <TableCell className="text-ink-2 font-extrabold tabular-nums max-md:absolute max-md:top-3 max-md:left-0 max-md:w-15 max-md:p-0 max-md:leading-tight max-md:wrap-break-word max-md:whitespace-normal">
        {getPokemonDetailLearnsetMethodDetail(learnset)}
      </TableCell>
      <TableCell className="whitespace-normal max-md:basis-full max-md:p-0">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-2 font-extrabold">
            {learnset.type && isPokemonTypeSlug(learnset.type.slug) ? (
              <PokemonTypeBadge
                type={learnset.type.slug}
                label={learnset.type.name}
                display="icon"
                size="md"
              />
            ) : null}
            {learnset.move.name}
          </span>
          {addedContentName ? (
            <Badge>
              {learnset.game ? null : (
                <span className="sr-only">Added in </span>
              )}
              {addedContentName}
            </Badge>
          ) : null}
        </span>
      </TableCell>
      <TableCell className="max-md:p-0">
        {learnset.attributes?.damage_class ? (
          <MoveCategoryIcon damageClass={learnset.attributes.damage_class} />
        ) : (
          <MissingValue />
        )}
      </TableCell>
      <TableCell data-label="Power" className={figureCellClassName}>
        {formatPokemonDetailLearnsetValue(learnset.attributes?.power) ?? (
          <MissingValue />
        )}
      </TableCell>
      <TableCell data-label="Acc." className={figureCellClassName}>
        {formatPokemonDetailLearnsetValue(
          learnset.attributes?.accuracy,
          "%",
        ) ?? <MissingValue />}
      </TableCell>
      <TableCell data-label="PP" className={figureCellClassName}>
        {formatPokemonDetailLearnsetValue(learnset.attributes?.pp) ?? (
          <MissingValue />
        )}
      </TableCell>
    </TableRow>
  );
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
        learnsets.length
          ? `${learnsets.length} moves in ${scopeName}`
          : "Not recorded yet"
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
            className="no-scrollbar max-w-full max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:*:shrink-0"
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
            <div className="mb-2.5 flex flex-wrap items-center gap-3">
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
                  className="no-scrollbar max-w-full max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:*:shrink-0"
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
            /*
             * Fixed columns from 768px: only the move's name varies, so it
             * takes the room left and every game's table lines up the same.
             */
            <Table className="max-md:block md:min-w-155 md:table-fixed">
              <TableHeader className="max-md:hidden">
                <TableRow>
                  <TableHead className="md:w-24">How</TableHead>
                  <TableHead>Move</TableHead>
                  <TableHead className="md:w-28">Category</TableHead>
                  <TableHead className="text-right md:w-24">Power</TableHead>
                  <TableHead className="text-right md:w-28">Accuracy</TableHead>
                  <TableHead className="text-right md:w-20">PP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="max-md:block">
                {filteredLearnsets.map((learnset) => (
                  <LearnsetRow
                    key={[
                      learnset.learnset.id,
                      learnset.learnset.move_id,
                      learnset.learnset.learn_method_id,
                      learnset.learnset.target_version_group_id,
                    ].join("-")}
                    learnset={learnset}
                  />
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="copy-note text-ink-2 py-4">No moves match.</p>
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

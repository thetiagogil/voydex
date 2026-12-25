import { tourTarget } from "@/config/tour";
import { PageHeader } from "@/shared/components/page/page-header";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";

import {
  getPokedexScopeCounts,
  getPokedexScopeProgress,
} from "../../data/pokedex-progress-model";
import type {
  MainlinePlayPokedexScope,
  PokedexProgressState,
} from "../../types";
import { FactRow } from "@/shared/components/surfaces/fact-row";

const getScopeProgress = (
  scope: MainlinePlayPokedexScope,
  stateBySpeciesId: ReadonlyMap<number, PokedexProgressState>,
) =>
  getPokedexScopeProgress({
    counts: getPokedexScopeCounts({ entries: scope.entries, stateBySpeciesId }),
    isCompletionRelevant: scope.isCompletionRelevant,
  });

/* "68% complete" and "272 of 400": the page head's line, and a phone's above its list. */
export const PokedexScopeProgressLine = ({
  scope,
  stateBySpeciesId,
}: {
  scope: MainlinePlayPokedexScope;
  stateBySpeciesId: ReadonlyMap<number, PokedexProgressState>;
}) => {
  const progress = getScopeProgress(scope, stateBySpeciesId);

  return (
    <FactRow
      facts={[
        <>
          <b className="text-ink font-extrabold tabular-nums">
            {progress.percentage}%
          </b>{" "}
          {progress.kind === "completion" ? "complete" : "caught"}
        </>,
        <span key="count" className="tabular-nums">
          {progress.caughtCount} of {progress.totalCount}
        </span>,
      ]}
    />
  );
};

/*
 * The Pokédex page head: its name, one line of progress, and a pill for each
 * Pokédex that counts toward completion.
 */
export const PokedexScopeOverviewSection = ({
  onScopeChange,
  scope,
  scopes,
  stateBySpeciesId,
}: {
  onScopeChange: (scopeId: number) => void;
  scope: MainlinePlayPokedexScope;
  scopes: MainlinePlayPokedexScope[];
  stateBySpeciesId: ReadonlyMap<number, PokedexProgressState>;
}) => {
  return (
    <section
      aria-labelledby="pokedex-scope-heading"
      className="grid min-w-0 grid-cols-1 gap-4"
    >
      <PageHeader
        headingId="pokedex-scope-heading"
        headingLevel="h2"
        title={scope.name}
        className="pt-0 sm:flex-wrap sm:pt-0"
        description={
          <PokedexScopeProgressLine
            scope={scope}
            stateBySpeciesId={stateBySpeciesId}
          />
        }
        action={
          scopes.length > 1 ? (
            <SegmentedControl
              ariaLabel="Pokédex"
              {...tourTarget("pokedex-scopes")}
              selectedTone="strong"
              phoneScroll
              onValueChange={(value) => onScopeChange(Number(value))}
              options={scopes.map((candidate) => {
                const candidateProgress = getScopeProgress(
                  candidate,
                  stateBySpeciesId,
                );

                return {
                  count: `${candidateProgress.caughtCount}/${candidateProgress.totalCount}`,
                  label: candidate.name,
                  value: String(candidate.id),
                };
              })}
              value={String(scope.id)}
            />
          ) : null
        }
      />
    </section>
  );
};

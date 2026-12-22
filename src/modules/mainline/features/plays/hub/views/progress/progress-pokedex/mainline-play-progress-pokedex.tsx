"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  FoldHead,
  FoldToggle,
  useFold,
} from "@/shared/components/surfaces/fold";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import {
  getBrowseOnlyPokedexScopes,
  getSelectablePokedexScopes,
} from "./data/pokedex-progress-model";
import { usePokedexMarks } from "./client/use-pokedex-marks";
import { PokedexProgressBrowserSection } from "./sections/browser/pokedex-progress-browser-section";
import {
  PokedexScopeOverviewSection,
  PokedexScopeProgressLine,
} from "./sections/scope-overview/pokedex-scope-overview-section";
import type { MainlinePlayProgressPokedexData } from "./types";

export const MainlinePlayProgressPokedex = ({
  data,
  initialScopeSlug,
  playId,
}: {
  data: MainlinePlayProgressPokedexData;
  initialScopeSlug?: string;
  playId: string;
}) => {
  const pathname = usePathname();
  /* A phone drops the page head: the search and chips pinned on top name it. */
  const isPhone = useIsMobile();
  const selectableScopes = getSelectablePokedexScopes(data.scopes);
  const initialScope =
    selectableScopes.find((scope) => scope.slug === initialScopeSlug) ??
    selectableScopes[0];
  const [activeScopeId, setActiveScopeId] = useState(initialScope?.id ?? null);
  /* The search and filter bar folds under the title, opened from its row. */
  const fold = useFold({});

  const { isSpeciesPending, stateBySpeciesId, updateSpeciesStates } =
    usePokedexMarks(data, playId);
  const activeScope =
    selectableScopes.find((scope) => scope.id === activeScopeId) ??
    selectableScopes[0] ??
    null;

  if (!activeScope) {
    return (
      <EmptyState
        headingLevel="h2"
        title="No Pokédex available"
        description="This game's Pokédex tracking data is not available yet."
      />
    );
  }

  const browseOnlyScopes = getBrowseOnlyPokedexScopes({
    parentScope: activeScope,
    scopes: data.scopes,
  });

  const selectScope = (scopeId: number) => {
    const scope = selectableScopes.find(
      (candidate) => candidate.id === scopeId,
    );

    if (!scope) {
      return;
    }

    setActiveScopeId(scopeId);

    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set("pokedex", scope.slug);
    /* The address follows the Pokédex without asking the server. */
    window.history.replaceState(null, "", `${pathname}?${searchParams}`);
  };

  const browser = (
    <PokedexProgressBrowserSection
      key={activeScope.id}
      browseScopes={browseOnlyScopes}
      isSpeciesPending={isSpeciesPending}
      onScopeChange={selectScope}
      onSpeciesBulkStateChange={(speciesIds, state, rangeLabel) => {
        void updateSpeciesStates(speciesIds, state, rangeLabel);
      }}
      onSpeciesStateChange={(speciesId, state) => {
        void updateSpeciesStates([speciesId], state);
      }}
      phone={isPhone}
      pokedexMode={data.pokedexMode}
      scope={activeScope}
      scopes={selectableScopes}
      searchOpen={fold.open}
      searchPanelId={fold.panelId}
      stateBySpeciesId={stateBySpeciesId}
    />
  );

  if (isPhone) {
    return (
      <div className="grid grid-cols-1">
        {/* The chips count it (All 400, Caught 272), so the line is read, not shown. */}
        <h2 className="sr-only">
          {activeScope.name},{" "}
          <PokedexScopeProgressLine
            scope={activeScope}
            stateBySpeciesId={stateBySpeciesId}
          />
        </h2>
        {browser}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <FoldHead
        toggle={
          <FoldToggle
            controls={fold.panelId}
            open={fold.open}
            onOpenChange={fold.setOpen}
          />
        }
      >
        <PokedexScopeOverviewSection
          onScopeChange={selectScope}
          scope={activeScope}
          scopes={selectableScopes}
          stateBySpeciesId={stateBySpeciesId}
        />
      </FoldHead>

      {browser}
    </div>
  );
};

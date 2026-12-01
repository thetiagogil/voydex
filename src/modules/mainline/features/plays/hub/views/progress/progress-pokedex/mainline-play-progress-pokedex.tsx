"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { FoldHead, FoldToggle, useFold } from "@/shared/components/fold";
import { EmptyState } from "@/shared/components/empty-state";

import {
  getBrowseOnlyPokedexScopes,
  getSelectablePokedexScopes,
} from "./data/pokedex-progress-model";
import { usePokedexMarks } from "./client/use-pokedex-marks";
import { PokedexProgressBrowserSection } from "./sections/browser/pokedex-progress-browser-section";
import { PokedexScopeOverviewSection } from "./sections/scope-overview/pokedex-scope-overview-section";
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

      <PokedexProgressBrowserSection
        key={activeScope.id}
        browseScopes={browseOnlyScopes}
        isSpeciesPending={isSpeciesPending}
        onSpeciesBulkStateChange={(speciesIds, state) => {
          void updateSpeciesStates(speciesIds, state);
        }}
        onSpeciesStateChange={(speciesId, state) => {
          void updateSpeciesStates([speciesId], state);
        }}
        pokedexMode={data.pokedexMode}
        scope={activeScope}
        searchOpen={fold.open}
        searchPanelId={fold.panelId}
        stateBySpeciesId={stateBySpeciesId}
      />
    </div>
  );
};

"use client";

import { Suspense, useRef, useState } from "react";

import { playPageReads } from "@/modules/mainline/features/plays/hub/client/play-page-reads";
import { useLocalPageRead } from "@/platform/local-db/local-db-context";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SearchControl } from "@/shared/components/fields/search-control";
import { Spinner } from "@/shared/components/ui/spinner";

import { usePokedexMarks } from "../../client/use-pokedex-marks";
import { PokedexMarkModeControl } from "../../components/pokedex-mark-mode";
import { PokedexSpeciesGrid } from "../../components/pokedex-species-grid";
import { PokedexSpeciesItem } from "../../components/pokedex-species-item";
import {
  findPokedexMatches,
  getPokedexEntryState,
} from "../../data/pokedex-progress-model";
import type {
  MainlinePlayProgressPokedexData,
  PokedexUpdateMode,
} from "../../types";

/* Enough to find the one you mean without scrolling far. */
const matchLimit = 12;

/*
 * The Pokémon that match, as the Pokédex's own cards: a tap marks one, as
 * on the Pokédex page, and a second tap clears it again.
 */
const PokedexMarkMatches = ({
  mode,
  playId,
  query,
}: {
  mode: PokedexUpdateMode;
  playId: string;
  query: string;
}) => {
  const read = playPageReads(playId).pokedex;
  const data = useLocalPageRead(read.key, read.read);

  if (!data) {
    return (
      <p className="text-ink-3 copy-note">
        {"This Play's Pokédex could not be opened."}
      </p>
    );
  }

  return (
    <PokedexMarkResults data={data} mode={mode} playId={playId} query={query} />
  );
};

const PokedexMarkResults = ({
  data,
  mode,
  playId,
  query,
}: {
  data: MainlinePlayProgressPokedexData;
  mode: PokedexUpdateMode;
  playId: string;
  query: string;
}) => {
  const { isSpeciesPending, stateBySpeciesId, updateSpeciesStates } =
    usePokedexMarks(data, playId);
  const matches = findPokedexMatches({
    limit: matchLimit,
    query,
    scopes: data.scopes,
  });
  const updateMode = data.pokedexMode === "caught_and_seen" ? mode : "caught";

  if (!query.trim()) {
    return (
      <p className="text-ink-3 copy-note">
        Type a name or a number from the {data.gameName} Pokédex.
      </p>
    );
  }

  if (!matches.length) {
    return (
      <p className="text-ink-3 copy-note" role="status">
        No Pokémon in this Pokédex match “{query.trim()}”.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      <p className="text-ink-3 copy-note" role="status">
        {matches.length === matchLimit
          ? `The first ${matchLimit} that match. Type more of the name to find the one you mean.`
          : `${matches.length} ${matches.length === 1 ? "Pokémon matches" : "Pokémon match"}.`}
      </p>
      <PokedexSpeciesGrid>
        {matches.map((entry) => (
          <PokedexSpeciesItem
            key={entry.speciesId}
            entry={entry}
            isPending={isSpeciesPending(entry.speciesId)}
            mode={updateMode}
            onStateChange={(state) =>
              void updateSpeciesStates([entry.speciesId], state)
            }
            state={getPokedexEntryState(entry, stateBySpeciesId)}
          />
        ))}
      </PokedexSpeciesGrid>
    </div>
  );
};

/*
 * The phone's Mark caught or seen: find a Pokémon in the Play's Pokédex by
 * name or number and tick it, without leaving the page. Caught or Seen
 * switches what a tap marks, for a Play that tracks both.
 */
export const PokedexMarkSheet = ({
  onOpenChange,
  open,
  playId,
  tracksSeen,
}: {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  playId: string;
  /* The Play counts what you've seen, so a tap can mark Seen. */
  tracksSeen: boolean;
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<PokedexUpdateMode>("caught");

  return (
    <OverlaySheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setQuery("");
      }}
      initialFocus={searchRef}
      size="sm"
      title="Mark caught or seen"
      toolbar={
        <div className="grid gap-3">
          <SearchControl
            ref={searchRef}
            ariaLabel="Search this Play's Pokédex"
            placeholder="Search name or number"
            value={query}
            onValueChange={setQuery}
          />
          {tracksSeen ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-2 copy-label">Tap marks as</span>
              <PokedexMarkModeControl onValueChange={setMode} value={mode} />
            </div>
          ) : null}
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="grid place-items-center py-6">
            <Spinner />
          </div>
        }
      >
        <PokedexMarkMatches mode={mode} playId={playId} query={query} />
      </Suspense>
    </OverlaySheet>
  );
};

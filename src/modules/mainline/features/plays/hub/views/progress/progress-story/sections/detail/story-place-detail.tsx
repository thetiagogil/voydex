"use client";

import { useState } from "react";

import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { Button } from "@/shared/components/ui/button";

import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import {
  getStoryPlacePokemonByForm,
  type StoryPlacePokemonGroup,
} from "../../data/story-place-pokemon";
import type { StoryPlace } from "../../types";
import { StoryMilestoneBattles } from "./story-milestone-battles";
import {
  StoryPokemonByWay,
  StoryPokemonFaces,
  type StoryPokemonFind,
} from "./story-place-pokemon-list";

/*
 * A place on the Story's way opened in full (#199): what happens there, the
 * battles fought there and the Pokémon found there in the Play's game.
 * They come with the Story, so a place opens with them at once. Beside the
 * route (`compact`) they are one line of small pictures, each once and
 * every way together (#538), and See details opens them in full; in a
 * sheet they are in full at once: a part per way, two across, a gift's
 * giver and when said once for the ones that share them.
 */
export const StoryPlaceDetail = ({
  battles,
  compact,
  find,
  note,
  onBattleSelect,
  place,
  pokemon,
}: {
  battles: StoryMatchupBattle[];
  compact: boolean;
  /* On Story's map: each Pokémon is a pick that lights where it is found. */
  find?: StoryPokemonFind;
  /* What happens there, in full. */
  note: string | null;
  onBattleSelect: (battle: StoryMatchupBattle) => void;
  place: StoryPlace;
  /* The Pokémon found there, by way. */
  pokemon: StoryPlacePokemonGroup[];
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  /* Each Pokémon once, with every way you meet it there. */
  const glance = getStoryPlacePokemonByForm(pokemon);

  return (
    <>
      {note ? <p className="text-ink copy-body">{note}</p> : null}
      <StoryMilestoneBattles
        battles={battles}
        inCard={compact}
        onSelect={onBattleSelect}
      />
      <SheetSection
        heading={compact ? "label" : "title"}
        title="Pokémon found here"
        aside={compact && glance.length ? glance.length : undefined}
        action={
          compact && glance.length ? (
            <Button
              type="button"
              variant="quiet"
              onClick={() => setDetailsOpen(true)}
            >
              See details
            </Button>
          ) : undefined
        }
      >
        {find && glance.length ? (
          <p className="text-ink-3 copy-note">
            Pick one to see on the map where it is found.
          </p>
        ) : null}
        {!glance.length ? (
          <p className="text-ink-3 copy-note">No wild Pokémon here.</p>
        ) : compact ? (
          <StoryPokemonFaces find={find} pokemon={glance} />
        ) : (
          <StoryPokemonByWay find={find} groups={pokemon} />
        )}
      </SheetSection>
      {compact && glance.length ? (
        <OverlaySheet
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          size="sm"
          title={`Pokémon at ${place.name}`}
          bodyClassName="grid content-start gap-6"
        >
          <StoryPokemonByWay groups={pokemon} />
        </OverlaySheet>
      ) : null}
    </>
  );
};

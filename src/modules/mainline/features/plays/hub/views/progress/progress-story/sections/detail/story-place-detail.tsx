"use client";

import { useState } from "react";

import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { SheetSection } from "@/shared/components/sheet-section";
import { Button } from "@/shared/components/ui/button";

import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import {
  getStoryPlacePokemonByForm,
  isStoryGiftOrTradeGroup,
  isStoryHandoverGroup,
  type StoryPlacePokemonGroup,
} from "../../data/story-place-pokemon";
import type { StoryPlace } from "../../types";
import { StoryMilestoneBattles } from "./story-milestone-battles";
import {
  StoryPokemonFaces,
  StoryPokemonList,
  StoryPokemonRows,
} from "./story-place-pokemon-list";

/*
 * A place on the Story's way opened in full (#199): what happens there, the
 * battles fought there and the Pokémon found there in the Play's game,
 * They come with the Story, so a place opens with them at once. Beside the
 * route (`compact`) the rest are one row of small pictures, each once, its
 * ways and levels in its tip and in a sheet away; in a sheet each is one
 * line with its ways and levels. A gift or a trade (#322) is always a line,
 * saying who gives it and when, so it's never a click away; prizes and
 * Pokémon you buy are lines in the sheet, as they're handed over too.
 */
export const StoryPlaceDetail = ({
  battles,
  compact,
  note,
  onBattleSelect,
  place,
  pokemon,
}: {
  battles: StoryMatchupBattle[];
  compact: boolean;
  /* What happens there, in full. */
  note: string | null;
  onBattleSelect: (battle: StoryMatchupBattle) => void;
  place: StoryPlace;
  /* The Pokémon found there, by way. */
  pokemon: StoryPlacePokemonGroup[];
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  /* Beside the route, what only sprites show waits in the sheet. */
  const glance = getStoryPlacePokemonByForm(
    pokemon.filter((group) => !isStoryGiftOrTradeGroup(group)),
  );
  const handedOver = pokemon.filter(isStoryHandoverGroup);
  const met = getStoryPlacePokemonByForm(
    pokemon.filter((group) => !isStoryHandoverGroup(group)),
  );
  /* Everything at the place in full: the ones met, then the ones handed over. */
  const fullList = (
    <>
      {met.length ? <StoryPokemonList pokemon={met} /> : null}
      {handedOver.length ? <StoryPokemonRows groups={handedOver} /> : null}
    </>
  );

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
        aside={
          compact && pokemon.length
            ? getStoryPlacePokemonByForm(pokemon).length
            : undefined
        }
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
        {!pokemon.length ? (
          <p className="text-ink-3 copy-note">No wild Pokémon here.</p>
        ) : compact ? (
          /* One row of pictures, then a gift or a trade a line each. */
          <div className="grid gap-4">
            {glance.length ? <StoryPokemonFaces pokemon={glance} /> : null}
            {pokemon.some(isStoryGiftOrTradeGroup) ? (
              <StoryPokemonRows
                groups={pokemon.filter(isStoryGiftOrTradeGroup)}
              />
            ) : null}
          </div>
        ) : (
          <div className="grid gap-6">{fullList}</div>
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
          {fullList}
        </OverlaySheet>
      ) : null}
    </>
  );
};

"use client";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";

import { useAddPokemonOpening } from "./add-pokemon-opening";

/*
 * "Add to your team" outside a Play (an empty Collection's way in, injected
 * by its route): Add Pokémon opens over the page, for that Play
 * (`useAddPokemonOpening`).
 */
export const AddToTeamButton = ({ playId }: { playId: string }) => {
  const adding = useAddPokemonOpening();

  return (
    <>
      <Button
        type="button"
        pending={adding.isOpening}
        onClick={() => adding.open(playId)}
      >
        <AppIcon icon={appIcons.actions.create} inline="start" />
        Add to your team
      </Button>
      {adding.sheet}
    </>
  );
};

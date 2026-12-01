"use client";

import {
  PlayPickerMenu,
  type PlayPickerMenuItem,
} from "@/modules/mainline/features/plays/shared/components/play-picker-menu";

import { useAddPokemonOpening } from "./add-pokemon-opening";

type CodexAddToPlayProps = {
  /* The shown form of the species; null for its default form. */
  formSlug: string | null;
  /* The Plays this species can join. */
  plays: PlayPickerMenuItem[];
  speciesSlug: string;
};

/*
 * The Codex entry's "Add to a Play" (Mainline's piece, injected through the
 * Codex's slots): pick a Play and Add Pokémon opens over the entry on this
 * species and form (`useAddPokemonOpening`).
 */
export const CodexAddToPlay = ({
  formSlug,
  plays,
  speciesSlug,
}: CodexAddToPlayProps) => {
  const adding = useAddPokemonOpening();

  return (
    <>
      <PlayPickerMenu
        heading="Add to which Play?"
        triggerLabel="Add to a Play"
        items={plays}
        newPlay={{ label: "Start a new Play" }}
        onPick={(play) => adding.open(play.id, { formSlug, speciesSlug })}
        pending={adding.isOpening}
      />
      {adding.sheet}
    </>
  );
};

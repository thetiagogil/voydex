"use client";

import { useSearchParams } from "next/navigation";

import { PokemonDetailPage } from "@/modules/mainline/features/codex/pokemon/detail/pokemon-detail-page";

/*
 * A Pokémon's entry in the game the address names (`?game=`), or where the
 * species opens without one; old `?versionGroup=` and `?generation=`
 * addresses keep their game.
 */
export const PokemonEntryRoute = ({ speciesSlug }: { speciesSlug: string }) => {
  const query = useSearchParams();

  return (
    <PokemonDetailPage
      form={query.get("form") ?? undefined}
      legacyScope={{
        generation: query.get("generation") ?? undefined,
        versionGroup: query.get("versionGroup") ?? undefined,
      }}
      speciesSlug={speciesSlug}
      versionGroupSlug={query.get("game") ?? undefined}
    />
  );
};

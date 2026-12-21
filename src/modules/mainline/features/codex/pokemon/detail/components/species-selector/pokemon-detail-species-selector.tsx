"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PokemonDetailSpeciesSelectorDesktop } from "@/modules/mainline/features/codex/pokemon/detail/components/species-selector/pokemon-detail-species-selector-desktop";
import { PokemonDetailSpeciesSelectorMobile } from "@/modules/mainline/features/codex/pokemon/detail/components/species-selector/pokemon-detail-species-selector-mobile";
import { usePokemonDetailSpeciesMenu } from "@/modules/mainline/features/codex/pokemon/detail/client/use-pokemon-detail-species-menu";
import { getPokemonHref } from "@/modules/mainline/features/codex/pokemon/detail/client/pokemon-detail-species-menu-model";
import type { PokemonDetailMenuPokemon } from "@/modules/reference/types";

type PokemonDetailSpeciesSelectorProps = {
  activeVersionGroupSlug: string | null;
  activePokemon: {
    name: string;
    slug: string;
  };
};

export const PokemonDetailSpeciesSelector = ({
  activeVersionGroupSlug,
  activePokemon,
}: PokemonDetailSpeciesSelectorProps) => {
  const router = useRouter();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const {
    activePokemonItem,
    groupHeaderBySlug,
    handleListScroll,
    handlePokemonHighlighted,
    inputValue,
    loadInitialPokemonItems,
    loadingMore,
    loadState,
    pokemonItems,
    updateInputValue,
  } = usePokemonDetailSpeciesMenu({
    activeVersionGroupSlug,
    activePokemonSlug: activePokemon.slug,
  });

  const openMobileSheet = (open: boolean) => {
    setMobileSheetOpen(open);

    if (open) {
      loadInitialPokemonItems();
    }
  };

  const navigateToPokemon = (pokemonItem: PokemonDetailMenuPokemon | null) => {
    if (!pokemonItem || pokemonItem.slug === activePokemon.slug) {
      return;
    }

    router.push(getPokemonHref(activeVersionGroupSlug, pokemonItem));
  };

  return (
    <>
      <PokemonDetailSpeciesSelectorDesktop
        activeVersionGroupSlug={activeVersionGroupSlug}
        activePokemon={activePokemon}
        activePokemonItem={activePokemonItem}
        groupHeaderBySlug={groupHeaderBySlug}
        handleListScroll={handleListScroll}
        handlePokemonHighlighted={handlePokemonHighlighted}
        inputValue={inputValue}
        loadInitialPokemonItems={loadInitialPokemonItems}
        loadingMore={loadingMore}
        loadState={loadState}
        navigateToPokemon={navigateToPokemon}
        pokemonItems={pokemonItems}
        updateInputValue={updateInputValue}
      />

      <PokemonDetailSpeciesSelectorMobile
        activeVersionGroupSlug={activeVersionGroupSlug}
        activePokemon={activePokemon}
        groupHeaderBySlug={groupHeaderBySlug}
        handleListScroll={handleListScroll}
        inputValue={inputValue}
        loadInitialPokemonItems={loadInitialPokemonItems}
        loadingMore={loadingMore}
        loadState={loadState}
        navigateToPokemon={navigateToPokemon}
        onOpenChange={openMobileSheet}
        open={mobileSheetOpen}
        pokemonItems={pokemonItems}
        updateInputValue={updateInputValue}
      />
    </>
  );
};

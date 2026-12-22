import type { PokemonDetailHeroSentencePart } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero-model";
import { PokemonDetailHeroWords } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero-words";
import type { PokemonDetailPokedexEntryText } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-pokedex-text";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";

type PokemonDetailPokedexEntryCardProps = {
  entries: PokemonDetailPokedexEntryText[];
  sentence: PokemonDetailHeroSentencePart[];
};

/*
 * A phone's row for the words the hero carries from 768px: what the open
 * game's Pokédex says and the page's one sentence, closed until asked for,
 * so the band above stays short.
 */
export const PokemonDetailPokedexEntryCard = ({
  entries,
  sentence,
}: PokemonDetailPokedexEntryCardProps) => {
  if (!entries.length && !sentence.length) {
    return null;
  }

  return (
    <DetailSectionCard
      id="pokedex-entry"
      title="Pokédex entry"
      layout="row"
      summary={entries[0]?.text ?? sentence.map((part) => part.text).join("")}
    >
      <PokemonDetailHeroWords flush entries={entries} sentence={sentence} />
    </DetailSectionCard>
  );
};

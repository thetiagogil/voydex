import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";

/* A decision's Pokémon: the one small Pokémon, with its name beside it. */
export const StoryPokemonEvidence = ({
  imageUrl,
  name,
  typeSlugs,
}: {
  imageUrl: string | null;
  name: string;
  typeSlugs: readonly string[];
}) => {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <PokemonAvatar
        className="size-11 shrink-0"
        decorative
        imageUrl={imageUrl}
        name={name}
        typeSlugs={typeSlugs}
      />

      <span className="copy-strong min-w-0 truncate">{name}</span>
    </span>
  );
};

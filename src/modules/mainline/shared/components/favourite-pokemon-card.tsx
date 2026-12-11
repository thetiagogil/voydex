import { formatPlayCount } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import type { TrainerPokemonEntry } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { formatNationalNumber } from "@/modules/mainline/shared/utils/trainer-pokemon-display";
import {
  PokemonCollectorCard,
  type PokemonCollectorCardSize,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";

type FavouritePokemonCardProps = {
  favourite: FavouritePokemon;
  /*
   * Opens one of yours in place: its sheet, with its Plays, on every page
   * that shows it. One that was never on a team has no Plays to show and
   * leads to the Codex instead.
   */
  onOpen: (owned: TrainerPokemonEntry) => void;
  selected?: boolean;
  size?: PokemonCollectorCardSize;
};

/*
 * A favourite Pokémon, the same card wherever favourites show (Home, the
 * Collection): the collector card, in its type's colour with its Plays once
 * it has been on a team of yours, and the same card in white while it never
 * has, since the colour is for what is yours. Its click is the card's, so
 * it is the same on every page: one of yours opens its sheet, one never on
 * a team its Codex page.
 */
export const FavouritePokemonCard = ({
  favourite,
  onOpen,
  selected = false,
  size,
}: FavouritePokemonCardProps) => {
  const { owned } = favourite;

  return (
    <PokemonCollectorCard
      absent={owned ? undefined : "unowned"}
      count={formatPlayCount(owned?.playIds.length ?? 0)}
      detail={owned ? "See its Plays" : "open in the Codex"}
      href={owned ? undefined : favourite.codexHref}
      imageUrl={favourite.imageUrl}
      name={favourite.name}
      /* A small card's top line has room for one fact: its Plays. */
      number={
        size === "sm"
          ? undefined
          : formatNationalNumber(favourite.nationalNumber)
      }
      onClick={owned ? () => onOpen(owned) : undefined}
      selected={selected}
      size={size}
      /* Only a card of yours tilts toward the pointer. */
      tilt={Boolean(owned)}
      types={favourite.types}
    />
  );
};

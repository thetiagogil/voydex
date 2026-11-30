import { formatPlayCount } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import { formatNationalNumber } from "@/modules/mainline/shared/utils/trainer-pokemon-display";
import {
  PokemonCollectorCard,
  type PokemonCollectorCardSize,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";

type FavouritePokemonCardProps = {
  favourite: FavouritePokemon;
  /*
   * Opens one of yours in place (its Plays, in the Collection). Without it,
   * and for one that was never on a team, the card leads to the Codex.
   */
  onOpen?: () => void;
  selected?: boolean;
  size?: PokemonCollectorCardSize;
};

/*
 * A favourite Pokémon, the same card wherever favourites show (Home, the
 * Collection): the collector card, in its type's colour with its Plays once
 * it has been on a team of yours, and the same card in white while it never
 * has, since the colour is for what is yours.
 */
export const FavouritePokemonCard = ({
  favourite,
  onOpen,
  selected = false,
  size,
}: FavouritePokemonCardProps) => {
  const { owned } = favourite;
  const opensInPlace = Boolean(owned && onOpen);

  return (
    <PokemonCollectorCard
      absent={owned ? undefined : "unowned"}
      count={formatPlayCount(owned?.playIds.length ?? 0)}
      detail={opensInPlace ? "See its Plays" : "open in the Codex"}
      href={opensInPlace ? undefined : favourite.codexHref}
      imageUrl={favourite.imageUrl}
      name={favourite.name}
      /* A small card's top line has room for one fact: its Plays. */
      number={
        size === "sm"
          ? undefined
          : formatNationalNumber(favourite.nationalNumber)
      }
      onClick={opensInPlace ? onOpen : undefined}
      selected={selected}
      size={size}
      /* Only a card of yours tilts toward the pointer. */
      tilt={Boolean(owned)}
      types={favourite.types}
    />
  );
};

import { Link } from "@/shared/components/actions/link";

import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { cn } from "@/shared/utils/cn";

type PokemonTileProps = {
  className?: string;
  href: string;
  imageUrl: string | null;
  /* The name it shows: the species' alone ("Raichu"). */
  name: string;
  /*
   * Its own name where that says more ("Alolan Raichu"): read out, and the
   * name its tip card gives.
   */
  nameReadAs?: string | null;
  /* Its National Pokédex number, the quiet line of its tip card. */
  number?: number | null;
  /*
   * Every type it has: the first tints its portrait and its tip card, the
   * tip shows them all. Empty where they aren't known (neutral).
   */
  typeSlugs: readonly string[];
};

/*
 * A small Pokémon that opens its entry: the one small portrait
 * (`PokemonAvatar`) with its species' name under it, for lists where a
 * card's number and type dots would be noise (a game's version exclusives,
 * its first partners). Under the pointer it shows the same card a small
 * Pokémon does everywhere: its own name ("Galarian Darumaka"), number and
 * every type.
 */
export const PokemonTile = ({
  className,
  href,
  imageUrl,
  name,
  nameReadAs,
  number,
  typeSlugs,
}: PokemonTileProps) => (
  <PokemonTip
    pokemon={{
      detail: number ? formatPokedexNumber(number) : null,
      imageUrl,
      name: nameReadAs ?? name,
      typeSlugs,
    }}
    trigger={
      <Link
        href={href}
        className={cn(
          "flex h-full min-w-0 flex-col items-center gap-1.5 rounded-sm px-1 py-1.5 text-center transition-transform duration-150 motion-safe:hover:-translate-y-0.75",
          className,
        )}
      >
        <PokemonAvatar
          className="w-full max-w-18"
          decorative
          imageUrl={imageUrl}
          name={name}
          typeSlugs={typeSlugs}
        />
        <b className="copy-label line-clamp-2 w-full leading-tight text-balance wrap-break-word">
          <PokemonShownName name={name} readAs={nameReadAs} />
        </b>
      </Link>
    }
  />
);

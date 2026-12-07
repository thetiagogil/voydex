import { Link } from "@/shared/components/link";

import {
  PokemonAvatar,
  PokemonTipCard,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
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
  /* Tints its portrait; neutral when it isn't known. */
  primaryTypeSlug?: string | null;
  /*
   * Every type it has, for its tip card: the first tints the card. Left
   * out, the tip takes `primaryTypeSlug`.
   */
  typeSlugs?: readonly string[];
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
  primaryTypeSlug = null,
  typeSlugs,
}: PokemonTileProps) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Link
          href={href}
          className={cn(
            "flex h-full min-w-0 flex-col items-center gap-1.5 rounded-sm px-1 py-1.5 text-center transition-transform duration-150 hover:-translate-y-0.75",
            className,
          )}
        />
      }
    >
      <PokemonAvatar
        className="w-full max-w-18"
        decorative
        imageUrl={imageUrl}
        name={name}
        typeSlug={primaryTypeSlug}
      />
      <b className="copy-label line-clamp-2 w-full leading-tight text-balance wrap-break-word">
        <PokemonShownName name={name} readAs={nameReadAs} />
      </b>
    </TooltipTrigger>
    <TooltipContent variant="card">
      <PokemonTipCard
        detail={number ? formatPokedexNumber(number) : null}
        picture={(pictureClassName) => (
          <PokemonAvatar
            className={pictureClassName}
            decorative
            ground="white"
            imageUrl={imageUrl}
            name={name}
            typeSlug={null}
          />
        )}
        name={nameReadAs ?? name}
        typeSlugs={typeSlugs ?? [primaryTypeSlug]}
      />
    </TooltipContent>
  </Tooltip>
);

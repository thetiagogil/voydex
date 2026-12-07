import { Link } from "@/shared/components/link";

import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import { IconTip } from "@/shared/components/icon-tip";
import { cn } from "@/shared/utils/cn";

type PokemonTileProps = {
  className?: string;
  href: string;
  imageUrl: string | null;
  /* The name it shows: the species' alone ("Raichu"). */
  name: string;
  /*
   * Its own name where that says more ("Alolan Raichu"): read out, and
   * shown on hover, as the Planner's cards do.
   */
  nameReadAs?: string | null;
  /* Tints its portrait; neutral when it isn't known. */
  primaryTypeSlug?: string | null;
};

/*
 * A small Pokémon that opens its entry: the one small portrait
 * (`PokemonAvatar`) with its name under it, for lists where a card's number
 * and type dots would be noise (a game's version exclusives, its first
 * partners).
 */
export const PokemonTile = ({
  className,
  href,
  imageUrl,
  name,
  nameReadAs,
  primaryTypeSlug = null,
}: PokemonTileProps) => (
  <IconTip
    label={nameReadAs && nameReadAs !== name ? nameReadAs : null}
    trigger={
      <Link
        href={href}
        className={cn(
          "flex h-full min-w-0 flex-col items-center gap-1.5 rounded-sm px-1 py-1.5 text-center transition-transform duration-150 hover:-translate-y-0.75",
          className,
        )}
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
      </Link>
    }
  />
);

import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { PokemonTypeIcon } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

type BadgeArtProps = {
  badge: MilestoneBadge;
  /* Loads at once and ahead of the rest, for a badge in view when the page opens. */
  eager?: boolean;
  /* Sizes the type icon a badge without a picture shows. */
  iconClassName: string;
};

/*
 * What a badge medallion or stamp holds, inside its round (which sets `--t`
 * and, for a badge with a picture, its type's soft wash): the badge's own
 * picture (a gym's badge, or an Alola trial's Z-Crystal, which is wide and
 * thin and so sits closer to the edge), or its type's icon on the full type
 * colour when it has no picture or the picture fails to load.
 */
export const BadgeArt = ({
  badge,
  eager = false,
  iconClassName,
}: BadgeArtProps) => (
  <FallbackImage
    src={badge.imageUrl}
    name={`${badge.type} badge`}
    loading={eager ? "eager" : "lazy"}
    fetchPriority={eager ? "high" : undefined}
    className={cn(
      "size-full rounded-full object-contain",
      badge.isWide ? "p-[9%]" : "p-[17%]",
    )}
    fallbackClassName="p-0 text-inherit"
    standIn={
      /* Covers the wash, so a failed picture looks like no picture. */
      <span className="grid size-full place-items-center rounded-full bg-(--t)">
        <PokemonTypeIcon type={badge.type} className={iconClassName} />
      </span>
    }
  />
);

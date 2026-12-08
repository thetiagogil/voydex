import type { ComponentProps } from "react";

import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { FallbackImage } from "@/shared/components/fallback-image";
import { cn } from "@/shared/utils/cn";

/*
 * The small round picture itself, with nothing round it: art on a pale tint
 * of `tintSlug` (neutral when it isn't a type), or on white inside a tip's
 * card, where the card carries the colour. `PokemonAvatar` and the Pokémon
 * tip both draw it, so the two are one picture. It passes a tip trigger's
 * props on to its disc.
 */
export const PokemonPicture = ({
  alt,
  art = "pokemon",
  className,
  ground = "tint",
  imageUrl,
  letters,
  name,
  tintSlug,
  ...props
}: Omit<ComponentProps<"span">, "children" | "style"> & {
  alt: string;
  art?: "pokemon" | "portrait";
  className?: string;
  ground?: "tint" | "white";
  imageUrl: string | null;
  letters?: string;
  name: string;
  tintSlug?: string | null;
}) => (
  <span
    {...props}
    style={getPokemonTypeCssVariables(
      tintSlug && isPokemonTypeSlug(tintSlug) ? tintSlug : null,
    )}
    className={cn(
      "grid aspect-square place-items-center overflow-hidden rounded-full",
      ground === "tint" ? "type-tint" : "bg-surface",
      className,
    )}
  >
    <FallbackImage
      src={imageUrl}
      letters={letters}
      name={name}
      alt={alt}
      loading="lazy"
      className={
        art === "portrait"
          ? "size-full object-cover object-top"
          : "size-[88%] object-contain"
      }
    />
  </span>
);

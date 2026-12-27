import type { ComponentProps } from "react";

import {
  getPokemonTypeCssVariables,
  type PokemonTypeCssVariables,
} from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

/*
 * The small round picture itself, with nothing round it: art on a pale tint
 * of `tintSlug` (neutral when it isn't a type), or on white inside a tip's
 * card, where the card carries the colour, or with no ground at all, the art
 * filling its box (a stand-in keeps a quiet disc). `PokemonAvatar` and the Pokémon
 * tip both draw it, so the two are one picture. It passes a tip trigger's
 * props on to its disc. `shape="square"` is a slot on a board (a Plan's
 * six): the same picture on a soft square.
 */
export type PokemonPictureShape = "round" | "square";

const pokemonPictureShapeClassNames = {
  round: "rounded-full",
  square: "rounded-sm",
} as const satisfies Record<PokemonPictureShape, string>;

export type PokemonPictureGround = "none" | "tint" | "white";

const pokemonPictureGroundClassNames = {
  none: null,
  tint: "type-tint",
  white: "bg-surface",
} as const satisfies Record<PokemonPictureGround, string | null>;

export const PokemonPicture = ({
  alt,
  art = "pokemon",
  className,
  colour,
  eager = false,
  ground = "tint",
  imageUrl,
  letters,
  name,
  shape = "round",
  tintSlug,
  ...props
}: Omit<ComponentProps<"span">, "children" | "style"> & {
  alt: string;
  art?: "pokemon" | "portrait";
  className?: string;
  /* A colour to tint it in place of a type's, such as its side's in a battle. */
  colour?: string;
  /* Loads at once and ahead of the rest, for a picture in view when the page opens. */
  eager?: boolean;
  ground?: PokemonPictureGround;
  imageUrl: string | null;
  letters?: string;
  name: string;
  shape?: PokemonPictureShape;
  tintSlug?: string | null;
}) => (
  <span
    {...props}
    style={
      colour
        ? ({ "--t": colour } satisfies PokemonTypeCssVariables)
        : getPokemonTypeCssVariables(
            tintSlug && isPokemonTypeSlug(tintSlug) ? tintSlug : null,
          )
    }
    className={cn(
      "grid aspect-square place-items-center",
      ground !== "none" && [
        "overflow-hidden",
        pokemonPictureShapeClassNames[shape],
      ],
      pokemonPictureGroundClassNames[ground],
      className,
    )}
  >
    <FallbackImage
      src={imageUrl}
      letters={letters}
      name={name}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={
        art === "portrait"
          ? "size-full object-cover object-top"
          : cn("object-contain", ground === "none" ? "size-full" : "size-[88%]")
      }
      fallbackClassName={
        ground === "none" ? "bg-surface-2 rounded-full" : undefined
      }
    />
  </span>
);

/*
 * An open place for a picture: a dashed ring of the same size and shape.
 * With `onClick` it is the way to fill it, a plus in the ring (`label`
 * names it).
 */
export const PokemonPictureSlot = ({
  className,
  label,
  onClick,
  shape = "round",
}: {
  className?: string;
  label: string;
  onClick?: () => void;
  shape?: PokemonPictureShape;
}) => {
  const ringClassName = cn(
    "empty-slot block aspect-square",
    pokemonPictureShapeClassNames[shape],
    className,
  );

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      /* A button is only as wide as its plus unless told otherwise. */
      className={cn(
        "w-full",
        ringClassName,
        "focus-ring text-ink-3 hover:text-ink-2 grid place-items-center transition-colors",
      )}
    >
      <AppIcon icon={appIcons.actions.create} size="md" />
      <span className="sr-only">{label}</span>
    </button>
  ) : (
    <span className={ringClassName}>
      <span className="sr-only">{label}</span>
    </span>
  );
};

import type { CSSProperties } from "react";

import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

type PartnerFigureProps = {
  /* The visible name under the art. */
  name: string;
  imageUrl: string | null;
  /*
   * Its types, in order: the first tints the stand-in shown when the art
   * can't load, and its tip shows them all.
   */
  typeSlugs: readonly (string | null | undefined)[];
  /* The accessible name when it is a control, such as "Grookey is my partner". */
  label?: string;
  /* Makes it a button that can be picked (see `selected`). */
  onClick?: () => void;
  selected?: boolean;
  /* Hops once, at the moment it is picked. */
  hop?: boolean;
  size?: "md" | "xl";
  className?: string;
  style?: CSSProperties;
};

const artSizes = {
  md: "size-24 sm:size-32",
  xl: "size-32 sm:size-45",
} as const;

/*
 * The name under something New Play shows standing on its own: a partner,
 * or the game it picked. A pill like every quiet control, white with a thin
 * outline; picked, it takes the blue fill with a check, at the same size.
 */
export const PickLabel = ({
  name,
  selected = false,
}: {
  name: string;
  selected?: boolean;
}) => (
  <span
    className={cn(
      "copy-strong -mt-0.5 inline-flex max-w-full items-center gap-1 truncate rounded-full border-[1.5px] px-3 py-1",
      selected
        ? "bg-calm border-transparent text-white"
        : "border-lip bg-surface text-ink",
    )}
  >
    {selected ? (
      <AppIcon icon={appIcons.status.active} size="sm" strokeWidth={3} />
    ) : null}
    <span className="truncate">{name}</span>
  </span>
);

/*
 * A first partner standing on its own: its art over a soft shadow and its
 * name on a pill under it. As a control it hops on hover; picked, its pill
 * takes the blue fill with a check. Under the pointer it opens its tip.
 */
export const PartnerFigure = ({
  className,
  imageUrl,
  label,
  name,
  onClick,
  selected = false,
  size = "md",
  hop = false,
  style,
  typeSlugs,
}: PartnerFigureProps) => {
  const [typeSlug] = typeSlugs;
  const content = (
    <>
      <span className="relative isolate grid max-w-full grid-cols-[minmax(0,1fr)] place-items-end justify-items-center">
        <span
          aria-hidden
          className="absolute bottom-1 left-1/2 -z-1 h-3.5 w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--ink)_24%,transparent),transparent)]"
        />
        <FallbackImage
          src={imageUrl}
          name={name}
          // Without art: a round sticker in its type's tint with its first
          // letter, shrunk to its slot in a crowded row on a phone.
          style={getPokemonTypeCssVariables(
            typeSlug && isPokemonTypeSlug(typeSlug) ? typeSlug : null,
          )}
          fallbackClassName="sticker aspect-square max-w-full h-auto! rounded-full"
          className={cn(
            // The art may spill past a crowded slot, as it always has.
            "ease-hop max-w-none object-contain transition-transform duration-300",
            artSizes[size],
            onClick &&
              "motion-safe:group-hover/partner:-translate-y-3 motion-reduce:transition-none",
            hop && "animate-hop motion-reduce:animate-none",
          )}
        />
      </span>
      <PickLabel name={name} selected={selected} />
    </>
  );
  const baseClassName = cn(
    "group/partner relative flex min-w-0 flex-col items-center rounded-lg outline-none",
    onClick && "focus-ring",
    className,
  );

  const tip = { imageUrl, name, typeSlugs };

  if (onClick) {
    return (
      <PokemonTip
        pokemon={tip}
        trigger={
          <button
            type="button"
            aria-label={label}
            aria-pressed={selected}
            onClick={onClick}
            style={style}
            className={baseClassName}
          >
            {content}
          </button>
        }
      />
    );
  }

  return (
    <PokemonTip
      pokemon={tip}
      trigger={
        <span style={style} className={baseClassName}>
          {content}
        </span>
      }
    />
  );
};

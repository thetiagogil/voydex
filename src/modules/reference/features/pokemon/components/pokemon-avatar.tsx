import type { ReactNode } from "react";

import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import {
  getPokemonTypeColour,
  getPokemonTypeCssVariables,
} from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { FallbackImage } from "@/shared/components/fallback-image";
import { Link } from "@/shared/components/link";
import { cn } from "@/shared/utils/cn";
import { TipBody, TipCard, TipMarks } from "@/shared/components/tip-parts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * The one small Pokémon: its art on a round pale tint of its type (neutral
 * when the type isn't known), sized by the caller. A team at a glance (a
 * Plan's strip, a Play card) is a row of these; an open slot beside them is
 * a dashed ring of the same size (`PokemonAvatarSlot`). Without art it shows
 * the name's first letter. `decorative` where the words beside it name it.
 * `art="portrait"` holds a trainer's head-and-shoulders portrait instead: it
 * fills the disc, cut at the bottom, where a Pokémon floats inside it.
 * Under the pointer it says who it is on a small card in its type's colour:
 * its picture larger, its name, `detail` under it and its type.
 */
export const PokemonAvatar = ({
  art = "pokemon",
  className,
  decorative = false,
  detail,
  ground = "tint",
  imageUrl,
  letters,
  name,
  tipTypeSlug,
  tipTypeSlugs,
  typeSlug,
}: {
  art?: "pokemon" | "portrait";
  className?: string;
  decorative?: boolean;
  /* The quiet line under its name in the tip: "Typhlosion · Lv. 48". */
  detail?: string | null;
  /* `white` for the picture inside a tip card, where the card carries the tint. */
  ground?: "tint" | "white";
  imageUrl: string | null;
  /* What its stand-in shows instead of the first letter (a trainer's initials). */
  letters?: string;
  name: string;
  /*
   * Its own type for the tip, where the disc's tint is someone else's (a
   * trainer's ace on the trainer's colour): null says none there. Left out,
   * the tip takes `typeSlug`.
   */
  tipTypeSlug?: string | null;
  /* Every type it has, for the tip, where the caller knows them all. */
  tipTypeSlugs?: readonly (string | null | undefined)[];
  typeSlug: string | null;
}) => {
  const type = typeSlug && isPokemonTypeSlug(typeSlug) ? typeSlug : null;
  const ownTypeSlug = tipTypeSlug === undefined ? typeSlug : tipTypeSlug;
  const tipType =
    ownTypeSlug && isPokemonTypeSlug(ownTypeSlug) ? ownTypeSlug : null;
  const picture = (ground: "tint" | "white", pictureClassName?: string) => (
    <span
      style={getPokemonTypeCssVariables(type)}
      className={cn(
        "grid aspect-square place-items-center overflow-hidden rounded-full",
        ground === "tint" ? "type-tint" : "bg-surface",
        pictureClassName,
      )}
    >
      <FallbackImage
        src={imageUrl}
        letters={letters}
        name={name}
        alt={decorative || ground === "white" ? "" : name}
        loading="lazy"
        className={
          art === "portrait"
            ? "size-full object-cover object-top"
            : "size-[88%] object-contain"
        }
      />
    </span>
  );

  /* Nothing to say without a name, as where the words beside it give it. */
  if (decorative || !name) {
    return picture(ground, className);
  }

  return (
    <Tooltip>
      <TooltipTrigger render={picture("tint", className)} />
      <TooltipContent variant="card">
        <PokemonTipCard
          detail={detail}
          name={name}
          picture={(pictureClassName) => picture("white", pictureClassName)}
          typeSlugs={tipTypeSlugs ?? [tipType]}
        />
      </TooltipContent>
    </Tooltip>
  );
};

/*
 * What a small Pokémon says under the pointer: a small trading card in its
 * first type's colour, its picture large on a pale panel of that type with
 * one quiet line in the corner (its number, a level), then its name and
 * every type it has.
 */
export const PokemonTipCard = ({
  detail,
  name,
  picture,
  typeSlugs,
}: {
  detail?: string | null;
  name: string;
  /* Its picture as the caller draws it, in the size given. */
  picture: (className: string) => ReactNode;
  /* Its types in order: the first tints the card. */
  typeSlugs: readonly (string | null | undefined)[];
}) => {
  const types = typeSlugs.filter(
    (slug): slug is PokemonTypeSlug => !!slug && isPokemonTypeSlug(slug),
  );
  const badges = types.length ? (
    <TipMarks>
      {types.map((type) => (
        <PokemonTypeBadge key={type} type={type} size="sm" />
      ))}
    </TipMarks>
  ) : null;

  return (
    <TipCard
      tint={getPokemonTypeColour(types[0] ?? null)}
      width="fit"
      className="w-52"
    >
      <TipBody>
        {/*
         * Its picture on a pale panel of its type across the top of the
         * white inside, its corners the inside's own, the number in its
         * corner; then the name and every type, as on a trading card.
         */}
        <span
          style={getPokemonTypeCssVariables(types[0] ?? null)}
          className="type-tint -mx-3 -mt-3 grid justify-items-center rounded-t-[inherit] pt-2 pb-2"
        >
          {detail ? (
            <span className="text-ink-2 copy-number justify-self-start px-3">
              {detail}
            </span>
          ) : null}
          {picture("size-24 bg-transparent")}
        </span>
        <div className="grid justify-items-center gap-1.5">
          <b className="copy-strong text-center">{name}</b>
          {badges}
        </div>
      </TipBody>
    </TipCard>
  );
};

/*
 * A small Pokémon you can open, its level under it: a team at a glance on a
 * phone (Overview's team). Six across a 320px phone it is 42px wide: its tap
 * reaches 4px round it, into the gap, so it is at least 44px.
 */
const avatarReachClassName =
  "relative max-md:after:absolute max-md:after:-inset-1 max-md:after:content-['']";

export const PokemonAvatarTile = ({
  href,
  imageUrl,
  level,
  name,
  typeSlug,
}: {
  href: string;
  imageUrl: string | null;
  level: number | null;
  name: string;
  typeSlug: string | null;
}) => (
  <Link
    href={href}
    className={cn(
      "focus-ring flex w-full min-w-0 flex-col items-center gap-1 rounded-2xl",
      avatarReachClassName,
    )}
  >
    <PokemonAvatar
      decorative
      className="w-full"
      imageUrl={imageUrl}
      name={name}
      typeSlug={typeSlug}
    />
    <span className="sr-only">{name} </span>
    {level === null ? null : (
      <span className="text-ink-2 copy-mark tabular-nums">Lv. {level}</span>
    )}
  </Link>
);

/*
 * An open slot beside avatars: a dashed ring of the same size. With `href`
 * it is the way to fill it, a plus in the ring (`label` names it).
 */
export const PokemonAvatarSlot = ({
  className,
  href,
  label,
}: {
  className?: string;
  href?: string;
  label: string;
}) => {
  const ringClassName = cn(
    "empty-slot block aspect-square rounded-full",
    className,
  );

  return href ? (
    <Link
      href={href}
      className={cn(
        ringClassName,
        "focus-ring text-ink-3 hover:text-ink-2 grid place-items-center transition-colors",
        avatarReachClassName,
      )}
    >
      <AppIcon icon={appIcons.actions.create} size="md" />
      <span className="sr-only">{label}</span>
    </Link>
  ) : (
    <span className={ringClassName}>
      <span className="sr-only">{label}</span>
    </span>
  );
};

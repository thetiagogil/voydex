import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import {
  getPokemonTypeColour,
  getPokemonTypeCssVariables,
} from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { CornerBubble, WarningMark } from "@/shared/components/corner-bubble";
import { FallbackImage } from "@/shared/components/fallback-image";
import { Link } from "@/shared/components/link";
import { cn } from "@/shared/utils/cn";
import { TipCard, TipHead } from "@/shared/components/tip-parts";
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
  imageUrl,
  letters,
  name,
  tipTypeSlug,
  typeSlug,
}: {
  art?: "pokemon" | "portrait";
  className?: string;
  decorative?: boolean;
  /* The quiet line under its name in the tip: "Typhlosion · Lv. 48". */
  detail?: string | null;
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
    return picture("tint", className);
  }

  return (
    <Tooltip>
      <TooltipTrigger render={picture("tint", className)} />
      <TooltipContent variant="card">
        <TipCard tint={getPokemonTypeColour(tipType)} width="fit">
          <TipHead
            leading={picture("white", "size-12 shrink-0")}
            name={name}
            sub={detail}
            trailing={
              tipType ? (
                <PokemonTypeBadge type={tipType} size="sm" />
              ) : undefined
            }
          />
        </TipCard>
      </TooltipContent>
    </Tooltip>
  );
};

/*
 * A small Pokémon you can open, its level under it: a team at a glance on a
 * phone (Overview's team, the Roster's reserve and past members). A link
 * with `href`, a button with `onClick`. A rule it breaks puts the amber "!"
 * on its corner; `detail` is read after its name, as on a collector card.
 */
export const PokemonAvatarTile = ({
  detail,
  href,
  imageUrl,
  level,
  name,
  onClick,
  typeSlug,
  warning,
}: {
  detail?: string;
  href?: string;
  imageUrl: string | null;
  level: number | null;
  name: string;
  onClick?: () => void;
  typeSlug: string | null;
  warning?: string;
}) => {
  const content = (
    <>
      <span className="relative w-full">
        <PokemonAvatar
          decorative
          className="w-full"
          imageUrl={imageUrl}
          name={name}
          typeSlug={typeSlug}
        />
        {warning ? (
          <CornerBubble corner="top-left">
            <WarningMark label={warning} />
          </CornerBubble>
        ) : null}
      </span>
      <span className="sr-only">{name} </span>
      {level === null ? null : (
        <span className="text-ink-2 copy-mark tabular-nums">Lv. {level}</span>
      )}
      {detail ? <span className="sr-only">, {detail}</span> : null}
    </>
  );

  return href ? (
    <Link href={href} className={avatarTileClassName}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={avatarTileClassName}>
      {content}
    </button>
  );
};

/* A whole tap round each small Pokémon, its level under it. */
const avatarTileClassName =
  "focus-ring flex w-full min-w-0 flex-col items-center gap-1 rounded-2xl";

/*
 * An open slot beside avatars: a dashed ring of the same size. With `href`
 * or `onClick` it is the way to fill it, a plus in the ring (`label` names
 * it).
 */
export const PokemonAvatarSlot = ({
  className,
  href,
  label,
  onClick,
}: {
  className?: string;
  href?: string;
  label: string;
  onClick?: () => void;
}) => {
  const ringClassName = cn(
    "empty-slot block aspect-square rounded-full",
    className,
  );
  const fillClassName = cn(
    ringClassName,
    "focus-ring text-ink-3 hover:text-ink-2 grid w-full place-items-center transition-colors",
  );
  const plus = (
    <>
      <AppIcon icon={appIcons.actions.create} size="md" />
      <span className="sr-only">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={fillClassName}>
        {plus}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={fillClassName}>
        {plus}
      </button>
    );
  }

  return (
    <span className={ringClassName}>
      <span className="sr-only">{label}</span>
    </span>
  );
};

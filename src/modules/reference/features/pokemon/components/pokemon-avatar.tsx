import {
  PokemonPicture,
  pokemonPictureShapeClassNames,
  type PokemonPictureShape,
} from "@/modules/reference/features/pokemon/components/pokemon-picture";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import type { PokemonTipFacts } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Link } from "@/shared/components/link";
import { cn } from "@/shared/utils/cn";

/*
 * The one small Pokémon: its art on a round pale tint of its first type
 * (neutral when the type isn't known), sized by the caller. A team at a
 * glance (a Plan's strip, a Play card) is a row of these; an open slot beside
 * them is a dashed ring of the same size (`PokemonAvatarSlot`). Without art
 * it shows the name's first letter. `decorative` where the words beside it
 * name it. Under the pointer it shows the Pokémon's tip (`PokemonTip`), its
 * name beside it or not: its picture larger, its name, `detail` and every
 * type it has. `art="portrait"` holds a trainer's head-and-shoulders
 * portrait instead: it fills the disc, cut at the bottom, where a Pokémon
 * floats inside it, and a person has no Pokémon tip. `shape="square"` is a
 * slot on a board (a Plan's six on its card): a soft square, as its open
 * slot is.
 */
export const PokemonAvatar = ({
  art = "pokemon",
  className,
  decorative = false,
  detail,
  eager,
  imageUrl,
  letters,
  name,
  noTip,
  shape,
  tint,
  tipRows,
  typeSlugs,
}: {
  art?: "pokemon" | "portrait";
  className?: string;
  decorative?: boolean;
  /* The quiet words beside its name in the tip: "Lv. 48", "#006". */
  detail?: string | null;
  /* Loads at once, for a picture in view when the page opens. */
  eager?: boolean;
  imageUrl: string | null;
  /* What its stand-in shows instead of the first letter (a trainer's initials). */
  letters?: string;
  name: string;
  /*
   * Why it opens no tip of its own: `covered`, a tip round it already
   * looks it over (its card's link, a hit's tip); `shown`, its row prints
   * its name and every type.
   */
  noTip?: "covered" | "shown";
  shape?: PokemonPictureShape;
  /*
   * The disc's colour where it isn't the Pokémon's own (a trainer's ace on
   * the trainer's type). Left out, the first of `typeSlugs` tints it.
   */
  tint?: string | null;
  /* Rows its tip adds under the head: where a place has it and at what levels. */
  tipRows?: PokemonTipFacts["rows"];
  /*
   * Every type it has, in order: the first tints the disc and its tip, and
   * the tip shows them all. Empty where the caller doesn't know them.
   */
  typeSlugs: readonly (string | null | undefined)[];
}) => {
  const picture = (
    <PokemonPicture
      alt={decorative ? "" : name}
      data-no-pokemon-tip={art === "portrait" ? "trainer" : noTip}
      art={art}
      className={className}
      eager={eager}
      imageUrl={imageUrl}
      letters={letters}
      name={name}
      shape={shape}
      tintSlug={tint === undefined ? typeSlugs[0] : tint}
    />
  );

  return art === "portrait" || noTip ? (
    picture
  ) : (
    <PokemonTip
      pokemon={{ detail, imageUrl, name, rows: tipRows, typeSlugs }}
      trigger={picture}
    />
  );
};

/*
 * A small Pokémon you can open, its level under it: a team at a glance on a
 * phone (Overview's team). Six across a 320px phone it is 42px wide: its tap
 * reaches 4px round it, into the gap, so it is at least 44px. The link opens
 * the Pokémon's tip, so a keyboard gets it too.
 */
const avatarReachClassName =
  "relative max-md:after:absolute max-md:after:-inset-1 max-md:after:content-['']";

export const PokemonAvatarTile = ({
  href,
  imageUrl,
  level,
  name,
  tipName,
  typeSlugs,
}: {
  href: string;
  imageUrl: string | null;
  level: number | null;
  /* What the link is read as: on a team, its nickname. */
  name: string;
  /* The name its tip gives, where that is another (the species). */
  tipName?: string | null;
  typeSlugs: readonly (string | null | undefined)[];
}) => {
  const detail = level === null ? null : `Lv. ${level}`;

  return (
    <PokemonTip
      pokemon={{ detail, imageUrl, name: tipName ?? name, typeSlugs }}
      trigger={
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
            name={tipName ?? name}
            noTip="covered"
            typeSlugs={typeSlugs}
          />
          <span className="sr-only">{name} </span>
          {detail === null ? null : (
            <span className="text-ink-2 copy-mark tabular-nums">{detail}</span>
          )}
        </Link>
      }
    />
  );
};

/*
 * An open slot beside avatars: a dashed ring of the same size. With `href`
 * it is the way to fill it, a plus in the ring (`label` names it).
 */
export const PokemonAvatarSlot = ({
  className,
  href,
  label,
  shape = "round",
}: {
  className?: string;
  href?: string;
  label: string;
  shape?: PokemonPictureShape;
}) => {
  const ringClassName = cn(
    "empty-slot block aspect-square",
    pokemonPictureShapeClassNames[shape],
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

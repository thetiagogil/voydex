import type { CSSProperties } from "react";

import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { getTrainerInitials } from "@/modules/reference/features/trainers/data/trainer-initials";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import {
  AppIcon,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

import { BadgeArt } from "./badge-art";

/*
 * Every moment wears one medallion: a round token with a white ring on a
 * soft drop (`--moment-drop`). Only what's inside changes: a gym badge in its
 * type (its picture, or its type's icon), a League or trial trophy in gold,
 * any other milestone with no picture its icon on the quiet blue (a wash, as
 * a picture's ground is, so it never outshouts one), a Pokémon on its type
 * tint, a note warm, a status neutral, and where the Play began in the accent. A
 * Pokémon's opens its tip under the pointer.
 */
export type MedallionContent =
  | (MilestoneBadge & { kind: "badge" })
  | { kind: "calm" | "gold"; icon: AppIconComponent }
  | {
      imageUrl: string;
      kind: "pokemon";
      /* The Pokémon pictured: its first letter stands in if the art fails. */
      name: string;
      /* Every type it has, in order: the first tints the medallion. */
      typeSlugs: readonly (string | null | undefined)[];
    }
  | {
      /* A trainer's head-and-shoulders portrait, filling the ring. */
      imageUrl: string;
      kind: "trainer";
      name: string;
      /* Their type tints the ring's ground; the calm blue without one. */
      typeSlug: PokemonTypeSlug | null;
    }
  | { icon: AppIconComponent; kind: "note" | "start" | "status" };

export type MedallionSize = "md" | "sm" | "xs";

const sizeClassNames: Record<MedallionSize, string> = {
  md: "moment-ring m-1.25 size-11.5 [&_svg]:size-5",
  sm: "moment-ring m-px size-8 [&_svg]:size-4",
  xs: "moment-ring-small m-0.5 size-6 [&_svg]:size-3.5",
};

const imageSizeClassNames: Record<MedallionSize, string> = {
  md: "size-14.5",
  sm: "size-10.5",
  xs: "size-8",
};

const getFirstType = (
  typeSlugs: readonly (string | null | undefined)[],
): PokemonTypeSlug | null => {
  const first = typeSlugs[0];

  return first && isPokemonTypeSlug(first) ? first : null;
};

const getMedallionStyle = (content: MedallionContent): CSSProperties => {
  switch (content.kind) {
    case "badge":
      return {
        ...getPokemonTypeCssVariables(content.type),
        /* A picture sits on its type's wash, a type icon on the full colour. */
        "--mf": content.imageUrl
          ? "color-mix(in oklab, var(--t) 16%, var(--surface))"
          : "var(--t)",
      } as CSSProperties;
    case "calm":
      return {
        "--mf": "var(--select-soft)",
        "--mr": "color-mix(in oklab, var(--calm) 35%, white)",
      } as CSSProperties;
    case "gold":
      return {
        "--mf": "var(--gold)",
        "--mr": "var(--gold-ring)",
      } as CSSProperties;
    case "pokemon":
      return {
        ...getPokemonTypeCssVariables(getFirstType(content.typeSlugs)),
        "--mf": "color-mix(in oklab, var(--t) 16%, var(--surface))",
      } as CSSProperties;
    case "trainer":
      return content.typeSlug
        ? ({
            ...getPokemonTypeCssVariables(content.typeSlug),
            "--mf": "color-mix(in oklab, var(--t) 16%, var(--surface))",
          } as CSSProperties)
        : ({
            "--mf": "var(--select-soft)",
            "--mr": "color-mix(in oklab, var(--calm) 35%, white)",
          } as CSSProperties);
    case "note":
      return {
        "--mf": "var(--warn-soft)",
        "--mr": "color-mix(in oklab, var(--warn) 40%, white)",
      } as CSSProperties;
    case "start":
      return {
        "--mf": "var(--action)",
        "--mr": "color-mix(in oklab, var(--action) 35%, white)",
      } as CSSProperties;
    case "status":
      return {
        "--mf": "var(--surface-2)",
        "--mr": "var(--line)",
      } as CSSProperties;
  }
};

const contentColourClassNames: Record<MedallionContent["kind"], string> = {
  badge: "text-white",
  calm: "text-select-ink [&_svg]:stroke-[2.2]",
  gold: "text-white [&_svg]:stroke-[2.4]",
  note: "text-warn-ink",
  pokemon: "",
  start: "text-white",
  status: "text-ink-2",
  trainer: "",
};

type MedallionProps = {
  className?: string;
  content: MedallionContent;
  /* A Pokémon that left the team: its art washed out (v3 .med.mon.faded). */
  faded?: boolean;
  label?: string;
  size?: MedallionSize;
};

export const Medallion = ({
  className,
  content,
  faded = false,
  label,
  size = "md",
}: MedallionProps) => {
  const medallion = (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={getMedallionStyle(content)}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full bg-(--mf)",
        content.kind === "pokemon" ? "overflow-visible" : "overflow-hidden",
        sizeClassNames[size],
        contentColourClassNames[content.kind],
        className,
      )}
    >
      {content.kind === "badge" ? (
        <BadgeArt badge={content} iconClassName="size-[48%]" />
      ) : content.kind === "pokemon" ? (
        <FallbackImage
          src={content.imageUrl}
          name={content.name}
          /*
           * Larger than the ring, so it can't sit in the ring's grid (the
           * grid would grow to its size and set it off to one side): it is
           * centred on the ring instead, standing out evenly all round.
           */
          className={cn(
            "absolute top-1/2 left-1/2 max-w-none -translate-1/2",
            imageSizeClassNames[size],
            faded && "opacity-75 saturate-30",
          )}
          /* The letter fills the ring; the art stands a little proud of it. */
          fallbackClassName="size-full"
        />
      ) : content.kind === "trainer" ? (
        <FallbackImage
          src={content.imageUrl}
          name={content.name}
          letters={getTrainerInitials(content.name)}
          /* Head and shoulders fill the ring, cut at the bottom. */
          className="size-full object-cover object-top"
          fallbackClassName="size-full"
        />
      ) : (
        <AppIcon icon={content.icon} aria-hidden />
      )}
    </span>
  );

  return content.kind === "pokemon" ? (
    <PokemonTip
      pokemon={{
        imageUrl: content.imageUrl,
        name: content.name,
        typeSlugs: content.typeSlugs,
      }}
      trigger={medallion}
    />
  ) : (
    medallion
  );
};

import type { ReactNode } from "react";

import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { FallbackImage } from "@/shared/components/fallback-image";
import type { OverlayHead } from "@/shared/components/overlay-frame";
import { cn } from "@/shared/utils/cn";

type PokemonSheetHeadProps = {
  /* Under the identity, on the tint: the Pokémon's own actions. */
  actions?: ReactNode;
  /* The title block beside the art; it renders the sheet's own title. */
  children: ReactNode;
  imageUrl: string | null;
  /*
   * `flush` fills a side sheet's or dialog's top edge to edge; `inset` is a
   * rounded card inside a bottom sheet's scroll, as v3's `.bs-card`.
   */
  layout: "flush" | "inset";
  /* The Pokémon pictured: its first letter stands in when there is no art. */
  name: string;
  /* A Pokémon you mean to have (a Plan's slot): its art sits on white, not as a sticker. */
  planned?: boolean;
  type: PokemonTypeSlug | null;
};

/*
 * The art of a sheet about a Pokémon, in its rounded square: yours as a
 * `sticker`; `plain` (white over the head's tint, with no edge) for one you
 * mean to have, as a Plan's slot; `bare` (the art alone, in the square's
 * room) on a white head, as a Plan's target beside what a Play recorded for
 * it. `silhouette` darkens one not caught yet. `size="inset"` is the smaller
 * square of a bottom sheet's inset head.
 */
export const PokemonSheetArt = ({
  imageUrl,
  look = "sticker",
  name,
  silhouette = false,
  size = "flush",
}: {
  imageUrl: string | null;
  look?: "bare" | "plain" | "sticker";
  /* The Pokémon pictured: its first letter stands in when there is no art. */
  name: string;
  silhouette?: boolean;
  size?: "flush" | "inset";
}) => (
  <span
    aria-hidden
    className={cn(
      "grid shrink-0 place-items-center rounded-lg",
      look === "sticker" && "sticker",
      look === "plain" && "bg-white/70",
      size === "inset" ? "size-21" : "size-20 sm:size-27.5",
    )}
  >
    <FallbackImage
      /* The sheet is about it: its head says all a tip would. */
      data-no-pokemon-tip="subject"
      src={imageUrl}
      name={name}
      className={cn(
        "max-w-none object-contain",
        silhouette && "opacity-10 brightness-0",
        size === "inset" ? "size-18" : "size-17.5 sm:size-24",
      )}
      /* A letter standing in stays readable, as it does on a card. */
      fallbackClassName={silhouette ? "opacity-100 brightness-100" : undefined}
    />
  </span>
);

/*
 * v3 `.sh-head`: the head of every sheet about one Pokémon (its Collection
 * sheet, adding or editing it, a Plan's slot). Its art as a sticker beside
 * the title, all on the type's tint, so the sheet carries the Pokémon's
 * colour.
 */
const PokemonSheetHead = ({
  actions,
  children,
  imageUrl,
  layout,
  name,
  planned = false,
  type,
}: PokemonSheetHeadProps) => {
  const inset = layout === "inset";

  return (
    <div
      style={getPokemonTypeCssVariables(type)}
      className={cn(
        "type-tint",
        inset ? "mt-1 rounded-lg p-4" : "px-4.5 py-4.5 sm:px-7 sm:pt-5.5",
      )}
    >
      <div className="flex items-center gap-4">
        <PokemonSheetArt
          imageUrl={imageUrl}
          name={name}
          look={planned ? "plain" : "sticker"}
          size={layout}
        />
        {children}
      </div>
      {actions ? <div className="mt-4">{actions}</div> : null}
    </div>
  );
};

/*
 * An overlay's `head` for a sheet about one Pokémon: the sheet places its
 * title block beside the art, on the head's side or inset layout.
 */
export const pokemonSheetHead = (
  head: Pick<
    PokemonSheetHeadProps,
    "actions" | "imageUrl" | "name" | "planned" | "type"
  >,
): OverlayHead => {
  const renderHead: OverlayHead = (title, layout) => (
    <PokemonSheetHead {...head} layout={layout}>
      {title}
    </PokemonSheetHead>
  );

  return renderHead;
};

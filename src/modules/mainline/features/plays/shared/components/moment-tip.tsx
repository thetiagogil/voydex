"use client";

import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  TipBody,
  TipCard,
  TipScroll,
  TipText,
} from "@/shared/components/tip-parts";

import type { MedallionContent } from "./medallion";

/*
 * The colour of what a moment is about: its Pokémon's first type, or its
 * gym badge's type. Anything else takes the app's blue.
 */
export const getMomentTipTint = (medallion?: MedallionContent) => {
  switch (medallion?.kind) {
    case "badge":
      return getPokemonTypeColour(medallion.type);
    case "pokemon":
      return getPokemonTypeColour(medallion.typeSlugs[0]);
    default:
      return null;
  }
};

/*
 * What a moment card leaves out, and only that: the text that explains the
 * moment (the player's note, or the game's own words for a milestone), a
 * paragraph for each line the player wrote, in a tip card the colour of what
 * the moment is about. What happened opens it, so the tip never says it
 * again. A note can run long, so the text scrolls past a fair height.
 */
export const MomentTip = ({
  description,
  medallion,
}: {
  description: string;
  medallion?: MedallionContent;
}) => (
  <TipCard tint={getMomentTipTint(medallion)} width="lg">
    <TipBody>
      <TipScroll>
        {description
          .split(/\n+/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
          .map((paragraph, index) => (
            <TipText key={index}>{paragraph}</TipText>
          ))}
      </TipScroll>
    </TipBody>
  </TipCard>
);

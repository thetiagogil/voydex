"use client";

import type { ReactNode } from "react";

import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { TipNamed, TipText } from "@/shared/components/tip-parts";

import { Medallion, type MedallionContent } from "./medallion";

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
 * What a moment card leaves out, in a tip card: the moment's medallion,
 * what happened (whole, where the card cuts it) and when to the minute on
 * the frame, then the full text inside (the player's note, or the game's
 * own words for a milestone), a paragraph for each line the player wrote.
 * A note can run long, so the text scrolls past a fair height instead of
 * running off the screen.
 */
export const MomentTip = ({
  description,
  headline,
  medallion,
  medallionFaded = false,
  when,
}: {
  description: string;
  headline: ReactNode;
  medallion?: MedallionContent;
  medallionFaded?: boolean;
  /* When it happened, day and time, as the card's own may say less. */
  when?: ReactNode;
}) => (
  <TipNamed
    leading={
      medallion ? (
        <Medallion content={medallion} faded={medallionFaded} size="sm" />
      ) : undefined
    }
    name={headline}
    sub={when}
    tint={getMomentTipTint(medallion)}
    width="lg"
  >
    <div
      /* Text that scrolls takes the focus, so a keyboard scrolls it too. */
      ref={(node) => {
        if (node && node.scrollHeight > node.clientHeight) {
          node.tabIndex = 0;
        }
      }}
      data-slot="moment-tip-text"
      className="focus-ring-inset grid max-h-72 gap-2 overflow-y-auto"
    >
      {description
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph, index) => (
          <TipText key={index}>{paragraph}</TipText>
        ))}
    </div>
  </TipNamed>
);

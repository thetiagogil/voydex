import type { PublicMoment, PublicPlayArt } from "@/config/public-art";
import { BadgeStamp } from "@/modules/mainline/features/plays/shared/components/badge-stamp";
import type { MedallionContent } from "@/modules/mainline/features/plays/shared/components/medallion";
import { MomentCard } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { getBadgeImageUrl } from "@/modules/reference/features/badges/data/badge-images";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { appIcons } from "@/shared/components/labels/app-icon";

/*
 * Mainline's public entry for the Play pieces the front page draws: the
 * badge stamps and the history rows are the Play's own components, mapped
 * from the example Play onto what each one reads. The site routes pass it in
 * (global features can't import a module); the contract is `PublicPlayArt`
 * in `@/config/public-art`.
 */

const toMedallionContent = (moment: PublicMoment): MedallionContent => {
  switch (moment.kind) {
    case "badge":
      return {
        imageUrl: getBadgeImageUrl(moment.spriteSlug),
        kind: "badge",
        type: moment.type,
      };
    case "note":
      return { icon: appIcons.actions.edit, kind: "note" };
    case "pokemon": {
      const imageUrl = getPokemonFormImageUrl(moment.pokemon);

      return imageUrl
        ? {
            imageUrl,
            kind: "pokemon",
            name: moment.pokemon.name,
            typeSlugs: moment.pokemon.types,
          }
        : { icon: appIcons.product.event, kind: "status" };
    }
  }
};

export const publicPlayArt = {
  badgeStamp: ({ eager, spriteSlug, tilt, type }) => (
    <BadgeStamp
      eager={eager}
      label=""
      state={{
        badge: { imageUrl: getBadgeImageUrl(spriteSlug), type },
        kind: "badge",
      }}
      tilt={tilt}
    />
  ),
  momentCard: ({ headline, moment, when }) => (
    <MomentCard
      headline={headline}
      medallion={toMedallionContent(moment)}
      when={when}
    />
  ),
} satisfies PublicPlayArt;

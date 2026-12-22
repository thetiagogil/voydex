import type { MedallionContent } from "@/modules/mainline/features/plays/shared/components/medallion";
import type { MomentMilestoneSubject } from "@/modules/mainline/features/plays/shared/data/play-moment-milestones";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import {
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";

const milestoneIconByTypeSlug: Record<string, AppIconComponent> = {
  boss: appIcons.product.battle,
  champion: appIcons.milestones.champion,
  decision: appIcons.product.activity,
  "elite-four": appIcons.product.battle,
  "grand-trial": appIcons.product.battle,
  legendary: appIcons.product.battle,
  noble: appIcons.product.battle,
  "promotion-match": appIcons.product.battle,
  rival: appIcons.product.battle,
  "team-star": appIcons.product.battle,
  titan: appIcons.product.battle,
  trial: appIcons.product.battle,
};

/* What a milestone medallion or League stamp holds, by milestone type. */
export const getMilestoneIcon = (typeSlug: string): AppIconComponent =>
  milestoneIconByTypeSlug[typeSlug] ?? appIcons.milestones.story;

/*
 * The milestones that are trophies, in gold: the League and the trials and
 * battles that stand in for gyms. A gym is its badge; anything else (the
 * story, a choice, a rival or boss) wears the calm blue.
 */
const trophyTypeSlugs = new Set([
  "champion",
  "elite-four",
  "grand-trial",
  "noble",
  "promotion-match",
  "team-star",
  "titan",
  "trial",
]);

export const isTrophyMilestone = (typeSlug: string | null | undefined) =>
  trophyTypeSlugs.has(typeSlug ?? "");

/*
 * A recorded milestone's medallion, a picture before an icon: its badge's
 * picture (a gym), else who or what it was about (the trainer or legendary
 * it is named for), else the mark of its place (the haunted tower, the
 * ship, a choice's own mark), else its badge's type (an Alola trial with no
 * one to show), else a gold trophy or its icon on the quiet blue.
 */
export const getMilestoneMedallion = ({
  badge,
  icon,
  isTrophy,
  subject = null,
}: {
  badge: MilestoneBadge | null | undefined;
  icon: AppIconComponent;
  isTrophy: boolean;
  subject?: MomentMilestoneSubject | null;
}): MedallionContent => {
  if (badge?.imageUrl) {
    return { ...badge, kind: "badge" };
  }

  if (subject?.kind === "place") {
    return { icon: subject.icon, kind: isTrophy ? "gold" : "calm" };
  }

  if (subject?.kind === "pokemon" && subject.pokemon.imageUrl) {
    return {
      imageUrl: subject.pokemon.imageUrl,
      kind: "pokemon",
      name: subject.pokemon.name,
      typeSlugs: subject.pokemon.typeSlugs,
    };
  }

  if (subject?.kind === "trainer" && subject.opponent.portraitUrl) {
    return {
      imageUrl: subject.opponent.portraitUrl,
      kind: "trainer",
      name: subject.opponent.name,
      typeSlug: subject.opponent.typeSlug,
    };
  }

  if (badge) {
    return { ...badge, kind: "badge" };
  }

  return { icon, kind: isTrophy ? "gold" : "calm" };
};

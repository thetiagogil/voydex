import { appIcons } from "@/shared/components/app-icon";

type EncounterWayKind = keyof typeof appIcons.encounterWays;

/*
 * Which kind of way an encounter way is, for its icon: the grass for what
 * walks out of the ground, the rod for every rod, the gift for whatever a
 * person hands you, the sparkles for the one-offs and the rest.
 */
const kindBySlug: Record<string, EncounterWayKind> = {
  "berry-tree": "tree",
  bought: "bought",
  cave: "cave",
  diving: "water",
  egg: "egg",
  "fishing-rod": "fishing",
  fossil: "fossil",
  gift: "gift",
  "good-rod": "fishing",
  ground: "grass",
  headbutt: "tree",
  "honey-tree": "tree",
  "old-rod": "fishing",
  prize: "bought",
  "rock-smash": "cave",
  shaking: "grass",
  starter: "gift",
  "super-rod": "fishing",
  surfing: "water",
  "tall-grass": "grass",
  trade: "trade",
  "trophy-garden": "grass",
};

export const getEncounterWayIcon = (slug: string) =>
  appIcons.encounterWays[kindBySlug[slug] ?? "special"];

import {
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";

type PlaceKind = keyof typeof appIcons.places;

/*
 * A place's kind, read from its name: the first line that matches wins, so
 * the rarer kinds come before the common ones (Victory Road is a cave, not
 * a road, and Seafoam Islands is ice, not the sea). The marks are the ones
 * milestones wear.
 */
const placeKinds: readonly (readonly [PlaceKind, RegExp])[] = [
  ["power", /\bpower plant\b/],
  ["safari", /\bsafari\b|\bwild zones?\b|\bgreat marsh\b/],
  ["ship", /^s\.s\. |\bship\b/],
  ["lab", /\blab(oratory)?\b/],
  ["mansion", /\bmansion\b|\bchateau\b|\bcastle\b|\bvilla\b/],
  ["hideout", /\bhideout\b|\bhq\b|\bbase\b/],
  ["training", /\bgym\b|\bdojo\b|\bstadium\b|\barena\b/],
  ["tournament", /\bleague\b/],
  ["ice", /\bic[ey]\b|\bfrost|\bsnow|\bglacier\b|\bseafoam\b|\bfrozen\b/],
  ["volcano", /\bvolcano\b|\blava\b|\bmagma\b|\bfiery\b|\bchimney\b/],
  [
    "ruins",
    /\bruins?\b|\btower\b|\bpillar\b|\btemple\b|\bshrine\b|\btomb\b|\blabyrinth\b|\bchamber\b/,
  ],
  ["tunnel", /\btunnel\b|\bpassage\b|\bmine\b|\bunderground\b/],
  [
    "cave",
    /\bcave(rn)?\b|\bgrotto\b|\bden\b|\bhollow\b|\bmt\.|\bmount(ain)?\b|\bhill\b|\bcanyon\b|\bvictory road\b|\bslope\b|\bpeak\b/,
  ],
  [
    "forest",
    /\bforest\b|\bwoods?\b|\bgrove\b|\bmeadow\b|\bgarden\b|\bpark\b|\bjungle\b/,
  ],
  [
    "lake",
    /\blake|\bsea\b|\bbay\b|\bbeach\b|\bisl(e|ands?)\b|\bfalls\b|\bspring\b|\bocean\b|\bcoast\b|\bshore\b|\bcape\b|\briver\b|\bpond\b|\bmarsh\b|\bswamp\b/,
  ],
  [
    "route",
    /\broute\b|\bpath\b|\broad\b|\btrail\b|\bpass\b|\bbridge\b|\bgate\b/,
  ],
  ["town", /\btown\b|\bvillage\b/],
  ["city", /\bcity\b|\bplaza\b/],
  ["house", /\bhouse\b|\bcottage\b|\bhome\b/],
];

/* The mark beside a place's name in a list; a pin for a kind it can't tell. */
export const getPlaceIcon = (name: string): AppIconComponent => {
  const words = name.toLowerCase();
  const kind = placeKinds.find(([, pattern]) => pattern.test(words))?.[0];

  return kind ? appIcons.places[kind] : appIcons.product.location;
};

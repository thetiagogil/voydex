import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * The Soft Clay type scale (`text-12` … `text-44`) and shadow roles are custom
 * theme values; tailwind-merge has to know them, or a size and a colour such
 * as `text-20 text-ink` would be treated as conflicting. `full-bleed` sets a
 * width and side margins, so a later one drops an earlier width or margin
 * (a component's `w-full`) instead of losing to it.
 */
const twMerge = extendTailwindMerge<"full-bleed">({
  extend: {
    classGroups: { "full-bleed": ["full-bleed"] },
    conflictingClassGroups: {
      "full-bleed": ["w", "mx", "ml", "mr", "ms", "me"],
    },
    theme: {
      shadow: ["soft", "cover", "float", "overlay", "card", "action", "game"],
      text: ["12", "13", "15", "16", "17", "20", "24", "28", "32", "44"],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

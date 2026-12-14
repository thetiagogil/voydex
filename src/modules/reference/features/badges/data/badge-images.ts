import { getReferenceAssetUrl } from "@/modules/reference/shared/data/reference-assets";

/*
 * A badge's picture on the assets site (a gym's badge, or the Z-Crystal an
 * Alola trial hands out in place of one), by its `sprite_slug`
 * (`badges/<slug>.webp`). Null without a slug or when the site isn't set up;
 * the badge then wears its type's icon.
 */
export const getBadgeImageUrl = (
  spriteSlug: string | null | undefined,
): string | null =>
  spriteSlug ? getReferenceAssetUrl(`badges/${spriteSlug}.webp`) : null;

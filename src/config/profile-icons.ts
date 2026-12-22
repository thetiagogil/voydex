import type { CSSProperties } from "react";

import type { PublicTypeSlug } from "@/config/public-art";

/*
 * The Pokémon a trainer can pick as their icon: the starters that have a
 * Legends: Z-A icon, in the order the picker shows them (generation, then
 * grass, fire and water). Each is a form of the game data (its id, name and
 * slug in `reference.pokemon_forms`, written here so a new device can offer
 * them before its data is in; a test holds them to the seeds)
 * with its type, which tints the disc behind its icon; the icon is
 * `pokemon/icons/<slug>.webp` on the voydex-assets site. Pikachu and Eevee are
 * the Yellow and Let's Go partners. The rest of the starters join when an
 * icon set that has them does.
 */
export const profileIcons = [
  { formId: 100, name: "Bulbasaur", slug: "bulbasaur", type: "grass" },
  { formId: 400, name: "Charmander", slug: "charmander", type: "fire" },
  { formId: 700, name: "Squirtle", slug: "squirtle", type: "water" },
  { formId: 2500, name: "Pikachu", slug: "pikachu", type: "electric" },
  { formId: 13300, name: "Eevee", slug: "eevee", type: "normal" },
  { formId: 15200, name: "Chikorita", slug: "chikorita", type: "grass" },
  { formId: 15800, name: "Totodile", slug: "totodile", type: "water" },
  { formId: 25200, name: "Treecko", slug: "treecko", type: "grass" },
  { formId: 25500, name: "Torchic", slug: "torchic", type: "fire" },
  { formId: 25800, name: "Mudkip", slug: "mudkip", type: "water" },
  { formId: 49800, name: "Tepig", slug: "tepig", type: "fire" },
  { formId: 65000, name: "Chespin", slug: "chespin", type: "grass" },
  { formId: 65300, name: "Fennekin", slug: "fennekin", type: "fire" },
  { formId: 65600, name: "Froakie", slug: "froakie", type: "water" },
] as const satisfies readonly {
  formId: number;
  name: string;
  slug: string;
  type: PublicTypeSlug;
}[];

export type ProfileIconSlug = (typeof profileIcons)[number]["slug"];

export const profileIconSlugs: readonly ProfileIconSlug[] = profileIcons.map(
  (icon) => icon.slug,
);

export const isProfileIconSlug = (value: unknown): value is ProfileIconSlug =>
  typeof value === "string" &&
  (profileIconSlugs as readonly string[]).includes(value);

/* The Pokémon's type, which tints the disc behind its icon. */
export const getProfileIconType = (slug: ProfileIconSlug): PublicTypeSlug =>
  profileIcons.find((icon) => icon.slug === slug)?.type ?? "normal";

/* Where an icon sits on the assets site. */
export const getProfileIconPath = (slug: ProfileIconSlug) =>
  `pokemon/icons/${slug}.webp`;

/*
 * The disc behind an icon: with the `type-tint` class, a pale wash of the
 * Pokémon's type (the same tint a team's portraits wear).
 */
export const getProfileIconTintStyle = (
  type: PublicTypeSlug,
): CSSProperties & { "--t": string } => ({ "--t": `var(--type-${type})` });

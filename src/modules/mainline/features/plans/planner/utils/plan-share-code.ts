import { appRoutes } from "@/config/routes";

/*
 * A Plan as a link (v3's Share), readable as it is:
 * `/app/planner?version=scarlet&team=koraidon,skeledirge,tinkaton`, the
 * version (which names its game too) and each Pokémon by its form's slug
 * ("galarian-articuno"). Sharing never changes a saved Plan, and importing
 * opens it as a new unsaved Plan. Links from before a Plan had one version
 * name only the game and carry the team as a code after "#plan=" (some with
 * species' slugs and roles, which are ignored); they still import.
 */
export type PlanShare = {
  slots: ({ slug: string } | null)[];
  /* The version it is for ("scarlet"); null on an older link. */
  versionGameSlug: string | null;
  /* The game ("sv"), named only by an older link. */
  versionGroupSlug: string | null;
};

/* Where a shared Plan is: its version, else (older links) its game. */
type PlanShareGame = Pick<PlanShare, "versionGameSlug" | "versionGroupSlug">;

const legacyShareKey = "plan";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const toSlug = (value: string | null | undefined) =>
  value && slugPattern.test(value) ? value : null;

const fromBase64Url = (code: string) => {
  const base64 = code.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));

  return new TextDecoder().decode(
    Uint8Array.from(binary, (character) => character.charCodeAt(0)),
  );
};

/* Up to six slugs into the six slots; an empty or odd one leaves a gap. */
const toSlots = (slugs: unknown[]): PlanShare["slots"] | null =>
  slugs.length > 6
    ? null
    : [
        ...slugs.map((slug) =>
          typeof slug === "string" && toSlug(slug) ? { slug } : null,
        ),
        ...Array(6 - slugs.length).fill(null),
      ];

/* An older link's code: `{ s: [[slug], 0, ...], v: game }` in base64. */
const decodeLegacyShare = (code: string): PlanShare | null => {
  try {
    const value = JSON.parse(fromBase64Url(code)) as {
      s?: unknown;
      v?: unknown;
    };
    const versionGroupSlug =
      typeof value.v === "string" ? toSlug(value.v) : null;
    const slots = Array.isArray(value.s)
      ? toSlots(
          value.s.map((slot) =>
            Array.isArray(slot) ? (slot as unknown[])[0] : null,
          ),
        )
      : null;

    return versionGroupSlug && slots
      ? { slots, versionGameSlug: null, versionGroupSlug }
      : null;
  } catch {
    return null;
  }
};

/*
 * Reads a pasted link (or the part from its "?" or "#") back into a Plan;
 * null for anything that isn't one.
 */
export const decodePlanShare = (input: string): PlanShare | null => {
  const text = input.trim();
  const hashIndex = text.indexOf("#");
  const address = hashIndex >= 0 ? text.slice(0, hashIndex) : text;
  const query = new URLSearchParams(address.slice(address.indexOf("?") + 1));
  const team = query.get("team");

  if (team !== null) {
    const versionGameSlug = toSlug(query.get("version"));
    const versionGroupSlug = toSlug(query.get("vg"));
    const slots = toSlots(team ? team.split(",") : []);

    return slots && (versionGameSlug || versionGroupSlug)
      ? { slots, versionGameSlug, versionGroupSlug }
      : null;
  }

  const fragment = hashIndex >= 0 ? text.slice(hashIndex + 1) : text;

  return decodeLegacyShare(
    new URLSearchParams(fragment).get(legacyShareKey) ?? fragment,
  );
};

/*
 * What a shared slug opens: by form slug, and by species slug for older
 * links, which open on the species' Pokédex form (the first offered, since
 * the pool lists it first). A form slug always wins over a species slug.
 */
export const toPlannerSlugIndex = <
  Pokemon extends { formSlug: string; speciesSlug: string },
>(
  pokemon: readonly Pokemon[],
): Map<string, Pokemon> => {
  const index = new Map(pokemon.map((entry) => [entry.formSlug, entry]));

  for (const entry of pokemon) {
    if (!index.has(entry.speciesSlug)) index.set(entry.speciesSlug, entry);
  }

  return index;
};

/* The Planner's six slots as a share: each Pokémon by its form's slug. */
export const toPlanShare = (
  slots: ({ formId: number } | null)[],
  byFormId: Map<number, { formSlug: string }>,
  game: PlanShareGame,
): PlanShare => ({
  ...game,
  slots: slots.map((member) => {
    const pokemon = member ? byFormId.get(member.formId) : undefined;
    return pokemon ? { slug: pokemon.formSlug } : null;
  }),
});

/* A saved Plan's members as a share: each by its slot, one to six. */
export const toSavedPlanShare = (
  members: { formSlug: string; slot: number }[],
  game: PlanShareGame,
): PlanShare => ({
  ...game,
  slots: Array.from({ length: 6 }, (_, index) => {
    const member = members.find((candidate) => candidate.slot === index + 1);
    return member ? { slug: member.formSlug } : null;
  }),
});

/*
 * Where a share opens: a new Plan on its version (an older link's on its
 * game), the team by name in its order, the gaps left out.
 */
export const getPlanSharePath = (share: PlanShare) => {
  const game = share.versionGameSlug
    ? `version=${share.versionGameSlug}`
    : `vg=${share.versionGroupSlug ?? ""}`;
  const team = share.slots.flatMap((slot) => (slot ? [slot.slug] : []));

  return `${appRoutes.mainlinePlanNew()}?${game}&team=${team.join(",")}`;
};

import {
  getPokemonFormImageUrl,
  getPokemonFormShinyImageUrl,
} from "@/modules/reference/features/pokemon/data/pokemon-images";

/* One Pokémon of the team saved with a milestone when it was recorded. */
export type PlayTeamSnapshotMember = {
  formId: number | null;
  formName: string | null;
  imageUrl: string | null;
  isShiny: boolean;
  position: number;
  speciesName: string;
  /* Every type it has, as the Play's game has them; empty when not read. */
  typeSlugs: readonly string[];
};

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const toText = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : null;

const toFormId = (value: unknown) => {
  const formId = Number(value);

  return value !== null && Number.isInteger(formId) && formId > 0
    ? formId
    : null;
};

/* The forms a timeline event's `team_snapshots` name, for their types. */
export const getPlayTeamSnapshotFormIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.flatMap((member) => {
        const formId = isRecord(member) ? toFormId(member.form_id) : null;

        return formId === null ? [] : [formId];
      })
    : [];

/*
 * A timeline event's `team_snapshots`, in team order, each with its types
 * from `typeSlugsByFormId`. Entries without a position or a species are
 * dropped; a shiny Pokémon gets its shiny art.
 */
export const parsePlayTeamSnapshot = (
  value: unknown,
  typeSlugsByFormId: Readonly<Record<number, readonly string[]>> = {},
): PlayTeamSnapshotMember[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .flatMap((member) => {
      if (!isRecord(member)) {
        return [];
      }

      const position = Number(member.position);
      const speciesName = toText(member.species_name);
      const formName = toText(member.form_name);
      const isShiny = member.is_shiny === true;
      const formId = toFormId(member.form_id);

      if (!Number.isFinite(position) || !speciesName) {
        return [];
      }

      const imageForm = {
        name: formName ?? speciesName,
        slug: toText(member.slug),
      };

      return [
        {
          formId,
          formName,
          imageUrl: isShiny
            ? getPokemonFormShinyImageUrl(imageForm)
            : getPokemonFormImageUrl(imageForm),
          isShiny,
          position,
          speciesName,
          typeSlugs: formId === null ? [] : (typeSlugsByFormId[formId] ?? []),
        },
      ];
    })
    .sort((first, second) => first.position - second.position);
};

/* How a snapshot Pokémon is named: its form, and whether it was shiny. */
export const getPlayTeamSnapshotMemberName = (member: PlayTeamSnapshotMember) =>
  `${member.formName ?? member.speciesName}${member.isShiny ? ", shiny" : ""}`;

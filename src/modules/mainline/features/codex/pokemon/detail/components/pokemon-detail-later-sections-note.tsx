import { TextLink } from "@/shared/components/actions/text-link";

import type { PokemonDetailMechanicNote } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-mechanic-notes";
import { formatGenerationName } from "@/modules/reference/features/games/utils/game-display";

export type PokemonDetailLaterSection = {
  /* The entry in the generation it arrives in, when the Pokémon is there. */
  href: string | null;
  note: PokemonDetailMechanicNote;
};

/*
 * A phone's line for the sections this game doesn't have: a row that could
 * only say "None in this game" leaves the list, and its group says so once
 * under its card ("Abilities arrive in Generation III."), the generation a
 * link to the entry there.
 */
export const PokemonDetailLaterSectionsNote = ({
  sections,
}: {
  sections: readonly PokemonDetailLaterSection[];
}) =>
  sections.map(({ href, note }, index) => (
    <span key={note.text}>
      {index ? " " : null}
      {note.arrivesIn ? (
        <>
          {`${note.text} `}
          {href ? (
            <TextLink href={href}>
              {formatGenerationName(note.arrivesIn)}
            </TextLink>
          ) : (
            formatGenerationName(note.arrivesIn)
          )}
          .
        </>
      ) : (
        `${note.text}.`
      )}
    </span>
  ));

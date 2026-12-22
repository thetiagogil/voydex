import type { PokemonDetailAbilitySlot } from "@/modules/mainline/features/codex/pokemon/detail/sections/abilities/pokemon-detail-abilities-model";
import { PokemonDetailMechanicNoteCard } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-mechanic-note";
import type { PokemonDetailMechanicNote } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-mechanic-notes";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { FactRow } from "@/shared/components/surfaces/fact-row";

type PokemonDetailAbilitiesCardProps = {
  abilitySlots: PokemonDetailAbilitySlot[];
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  /* In place of abilities when the game has none, with the entry where they arrive. */
  note: PokemonDetailMechanicNote | null;
  noteHref?: string | null;
};

/*
 * The abilities the Pokémon has, one tile each under the other (its slot,
 * name and effect), the same tiles Training and Breeding use for their
 * facts, so the three cards of the row read as one family. In a game
 * without abilities a quiet note takes their place.
 */
export const PokemonDetailAbilitiesCard = ({
  abilitySlots,
  layout,
  note,
  noteHref,
}: PokemonDetailAbilitiesCardProps) => {
  return (
    <DetailSectionCard
      id="abilities"
      title="Abilities"
      className="h-full"
      layout={layout}
      summary={
        note ? (
          "None in this game"
        ) : abilitySlots.length ? (
          <FactRow
            divide="line"
            wrap={false}
            facts={abilitySlots.map((slot) => slot.ability.name)}
          />
        ) : (
          "Not recorded yet"
        )
      }
    >
      {note ? (
        <PokemonDetailMechanicNoteCard arrivesHref={noteHref} note={note} />
      ) : !abilitySlots.length ? (
        <p className="copy-note text-ink-3">
          Its abilities aren&apos;t recorded yet.
        </p>
      ) : (
        <dl className="grid gap-2">
          {abilitySlots.map((abilitySlot) => (
            <div
              key={`${abilitySlot.token}-${abilitySlot.ability.id}`}
              className="tile min-w-0"
            >
              <dt className="text-ink-2 copy-mark">{abilitySlot.label}</dt>
              <dd>
                <span className="copy-strong block">
                  {abilitySlot.ability.name}
                </span>
                <span className="text-ink-2 copy-note block">
                  {abilitySlot.effectSummary ?? "No effect summary recorded."}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </DetailSectionCard>
  );
};

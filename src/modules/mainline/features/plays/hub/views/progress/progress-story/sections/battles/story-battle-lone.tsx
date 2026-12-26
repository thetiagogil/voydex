import { useId } from "react";

import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { SheetSection } from "@/shared/components/overlays/sheet-section";

import type {
  StoryOpponentPokemon,
  StoryWeakness,
} from "../../data/story-battle-reading";
import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import { formatMultiplier } from "./story-battle-hits";

/*
 * The moves of the one Pokémon you face, as your own Pokémon's are on the
 * Team page: on their type's tint, each opening what it does.
 */
export const LoneMoves = ({ pokemon }: { pokemon: StoryOpponentPokemon }) => {
  const labelId = useId();

  return (
    <SheetSection
      className="mt-9 gap-3"
      title={<span id={labelId}>Its moves</span>}
    >
      {pokemon.moves.length ? (
        <MoveRows
          labelledBy={labelId}
          moves={pokemon.moves.map((move, position) => ({
            /* Nothing at all where the game has none, not a dash. */
            accuracy: move.showsAccuracy ? move.accuracy : undefined,
            category: move.damageClass,
            effect: null,
            name: move.name,
            position,
            power: move.power,
            type: move.type
              ? { name: move.type.name, slug: move.type.slug }
              : null,
          }))}
        />
      ) : (
        <p className="text-ink-2 copy-note">Its moves aren&apos;t in Voydex.</p>
      )}
    </SheetSection>
  );
};

/*
 * Every type the one Pokémon you face is weak to, hardest first: the type,
 * how hard, and which of yours has a move of it, or that none does.
 */
export const LoneWeaknesses = ({
  members,
  weaknesses,
}: {
  members: StoryMatchupBattle["members"];
  weaknesses: StoryWeakness[];
}) =>
  weaknesses.length ? (
    <SheetSection className="mt-9 gap-3" title="Weak to">
      <ul className="divide-line grid divide-y">
        {weaknesses.map(({ cover, multiplier, type }) => {
          const owner = cover ? members[cover.memberIndex]?.member : null;

          return (
            <li
              key={type.slug}
              className="flex min-h-12 items-center gap-3 py-2"
            >
              <span className="w-24 shrink-0">
                {isPokemonTypeSlug(type.slug) ? (
                  <PokemonTypeBadge
                    type={type.slug}
                    label={type.name}
                    display="icon-label"
                    size="sm"
                  />
                ) : null}
              </span>
              <span className="copy-strong w-8 shrink-0 tabular-nums">
                {formatMultiplier(multiplier)}
              </span>
              {cover && owner ? (
                <span className="copy-body min-w-0 flex-1 truncate">
                  {getPlayTeamMemberName(owner)}&apos;s {cover.moveName}
                </span>
              ) : (
                <span className="text-ink-3 copy-body min-w-0 flex-1">
                  None of your moves
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </SheetSection>
  ) : null;

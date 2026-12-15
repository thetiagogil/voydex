import type { MainlinePlayTeamMove } from "@/modules/mainline/features/plays/shared/types";
import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { cn } from "@/shared/utils/cn";
import { MoveCategoryIcon } from "@/modules/reference/features/moves/components/move-category-icon";
import { MoveTip } from "@/modules/reference/features/moves/components/move-tip";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

/* One move as a row shows it: its type, name, category and its tip's figures. */
export type MoveRowMove = {
  /* Its figures as the Play's game plays them, for its tip. */
  accuracy?: number | null;
  power?: number | null;
  pp?: number | null;
  /* Physical, Special or Status, at the end of the row. */
  category: string | null;
  /* Takes the category's place, such as "From Flamethrower" for a Z-Move. */
  detail?: string;
  /* What the move does, in its tip. */
  effect: string | null;
  name: string;
  position: number;
  type: Pick<NonNullable<MainlinePlayTeamMove["type"]>, "name" | "slug"> | null;
};

const rowClassName = "flex min-h-13 min-w-0 items-center gap-2 px-3 py-2.5";

const MoveRow = ({ move }: { move: MoveRowMove }) => {
  const typeSlug =
    move.type && isPokemonTypeSlug(move.type.slug) ? move.type.slug : null;
  const hasTip = Boolean(move.effect || move.power || move.accuracy || move.pp);
  const content = (
    <>
      {typeSlug ? (
        <PokemonTypeBadge
          type={typeSlug}
          label={move.type?.name}
          display="icon"
          size="md"
        />
      ) : (
        <span
          aria-hidden
          className="empty-slot size-5.5 shrink-0 rounded-full"
        />
      )}
      <span className="copy-strong min-w-0 flex-1 truncate">{move.name}</span>
      {move.detail ? (
        <span className="text-ink-tint copy-mark shrink-0">{move.detail}</span>
      ) : (
        <MoveCategoryIcon damageClass={move.category} tip={!hasTip} />
      )}
    </>
  );

  return (
    <li
      style={getPokemonTypeCssVariables(typeSlug)}
      className={cn(
        "min-w-0 rounded-sm bg-[color-mix(in_oklab,var(--t)_12%,var(--surface))]",
        !hasTip && rowClassName,
      )}
    >
      {hasTip ? (
        /*
         * Every move card opens what the move does, so the whole card is the
         * trigger and its name needs no dots.
         */
        <ExplanatoryTip
          trigger={
            <button
              type="button"
              className={cn(
                rowClassName,
                "focus-ring w-full cursor-help rounded-sm text-left hover:bg-[color-mix(in_oklab,var(--t)_8%,transparent)]",
              )}
            />
          }
          content={
            <MoveTip
              move={{
                accuracy: move.accuracy,
                /* A Z-Move or Max Move reads its own way: no category of its own. */
                category: move.detail ? null : move.category,
                effect: move.effect,
                name: move.name,
                power: move.power,
                pp: move.pp,
                typeName: move.type?.name,
                typeSlug,
              }}
            />
          }
        >
          {content}
        </ExplanatoryTip>
      ) : (
        content
      )}
    </li>
  );
};

/*
 * Moves, each on its type's tint in one line like the editor's: type icon,
 * name, and its category's icon (or what it came from) at the end, the whole
 * card opening what the move does. Two across from a small tablet. Yours on
 * Team, and a Pokémon's you battle in Story.
 */
export const MoveRows = ({
  labelledBy,
  moves,
}: {
  /* The id of the words that name the list. */
  labelledBy: string;
  moves: MoveRowMove[];
}) => (
  <ol aria-labelledby={labelledBy} className="grid gap-2 sm:grid-cols-2">
    {moves.map((move) => (
      <MoveRow key={move.position} move={move} />
    ))}
  </ol>
);

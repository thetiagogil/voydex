import { getMoveCategory } from "@/modules/reference/features/moves/domain/move-categories";
import { PokemonTypeMark } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import {
  TipBody,
  TipCard,
  TipFigures,
  TipHead,
  TipText,
} from "@/shared/components/tips/tip-parts";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/*
 * What a move's tip shows, as the game it is in plays it. A figure is null
 * when the move doesn't have it, and left out when its game doesn't
 * (`getShownMoveFigures`).
 */
export type MoveTipMove = {
  accuracy?: number | null;
  /* Physical, Special or Status. */
  category?: string | null;
  effect?: string | null;
  name: string;
  power?: number | null;
  pp?: number | null;
  typeName?: string | null;
  typeSlug?: string | null;
};

/* A figure a move doesn't have (a status move's power) is a dash. */
const getTipFigures = ({ accuracy, power, pp }: MoveTipMove) =>
  [
    { label: "Power", value: power },
    { label: "Accuracy", value: accuracy },
    { label: "PP", value: pp },
  ].flatMap(({ label, value }) =>
    value === undefined ? [] : [{ label, value: value ?? "–" }],
  );

/*
 * The one tip of a move, wherever a move shows (a roster's rows, the move
 * field and its list): a card in its type's colour, then its power,
 * accuracy and PP as figures and what it does. Each fact is on it once.
 * Its type is the mark and the card's colour, with no word beside them (a
 * type with no mark is named). Its category is the word alone, as the row
 * the tip opens from already draws its icon. The figures are left out
 * where none is known.
 */
export const MoveTip = ({ move }: { move: MoveTipMove }) => {
  const type =
    move.typeSlug && isPokemonTypeSlug(move.typeSlug) ? move.typeSlug : null;
  const category = getMoveCategory(move.category);
  const hasFigures = [move.power, move.accuracy, move.pp].some(
    (figure) => figure !== null && figure !== undefined,
  );

  return (
    <TipCard tint={getPokemonTypeColour(type)}>
      <TipHead
        leading={
          type ? (
            <PokemonTypeMark
              type={type}
              className="size-9 shrink-0"
              iconClassName="size-4.5"
            />
          ) : undefined
        }
        name={
          type && move.typeName ? (
            <>
              {move.name}
              {/* The mark is a picture: a screen reader gets its word. */}
              <span className="sr-only">, {move.typeName}</span>
            </>
          ) : (
            move.name
          )
        }
        sub={
          type ? (
            category?.label
          ) : (
            <FactRow facts={[move.typeName, category?.label]} />
          )
        }
      />
      {hasFigures || move.effect ? (
        <TipBody>
          {hasFigures ? <TipFigures figures={getTipFigures(move)} /> : null}
          {move.effect ? <TipText>{move.effect}</TipText> : null}
        </TipBody>
      ) : null}
    </TipCard>
  );
};

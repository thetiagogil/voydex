"use client";

import {
  formatPokemonDetailLearnsetValue,
  getPokemonDetailLearnsetAddedContentName,
  getPokemonDetailLearnsetMethodDetail,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnset-table-model";
import { MoveCategoryIcon } from "@/modules/reference/features/moves/components/move-category-icon";
import { MoveTip } from "@/modules/reference/features/moves/components/move-tip";
import {
  getMoveFactSupport,
  type MoveFactSupport,
} from "@/modules/reference/features/moves/domain/move-facts";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { PokemonLearnsetSummary } from "@/modules/reference/types";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { Badge } from "@/shared/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { useIsMobile } from "@/shared/hooks/use-mobile";

/* A short value sits centred under its title, close together on a phone. */
const figureHeadClassName = "px-0 text-center";
const figureCellClassName = `${figureHeadClassName} font-bold tabular-nums`;

/* What a cell shows when the move has no such value. */
const MissingValue = () => {
  return (
    <>
      <span aria-hidden className="text-ink-3">
        –
      </span>
      <span className="sr-only">None</span>
    </>
  );
};

/* A column's title, cut short on a phone and whole to a screen reader. */
const ShortTitle = ({ short, title }: { short: string; title: string }) => (
  <>
    <span aria-hidden className="md:hidden">
      {short}
    </span>
    <span className="max-md:sr-only">{title}</span>
  </>
);

const LearnsetRow = ({
  endsInSpace,
  facts,
  learnset,
  showsEffect,
}: {
  endsInSpace: boolean;
  facts: MoveFactSupport;
  learnset: PokemonLearnsetSummary;
  /* What the move does has its own column; else its name opens it. */
  showsEffect: boolean;
}) => {
  const { attributes, move } = learnset;
  const addedContentName = getPokemonDetailLearnsetAddedContentName(learnset);
  const addedContent = addedContentName ? (
    <>
      {learnset.game ? null : <span className="sr-only">Added in </span>}
      {addedContentName}
    </>
  ) : null;
  const methodDetail = getPokemonDetailLearnsetMethodDetail(learnset);
  const typeSlug =
    learnset.type && isPokemonTypeSlug(learnset.type.slug)
      ? learnset.type.slug
      : null;
  const effect = facts.effect ? attributes?.effect_summary : null;

  return (
    <TableRow>
      <TableCell
        narrow="hide"
        className="text-ink-2 pr-0 pl-1.5 font-bold whitespace-normal tabular-nums md:pl-4"
      >
        {methodDetail}
      </TableCell>
      <TableCell className="px-0.5 whitespace-normal max-[379px]:pl-1.5 md:px-2.5">
        <span className="flex items-center gap-2">
          {typeSlug ? (
            <PokemonTypeBadge
              type={typeSlug}
              label={learnset.type?.name}
              display="icon"
              size="md"
            />
          ) : null}
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="md:text-15 min-w-0 font-extrabold wrap-break-word">
              {effect && !showsEffect ? (
                <ExplanatoryTip
                  content={
                    <MoveTip
                      move={{
                        accuracy: attributes?.accuracy,
                        category: attributes?.damage_class,
                        effect,
                        name: move.name,
                        power: attributes?.power,
                        pp: attributes?.pp,
                        typeName: learnset.type?.name,
                        typeSlug,
                      }}
                    />
                  }
                >
                  {move.name}
                </ExplanatoryTip>
              ) : (
                move.name
              )}
            </span>
            {/* A narrow phone has no room for the How column. */}
            <span className="copy-mark text-ink-3 basis-full min-[380px]:hidden">
              {methodDetail}
            </span>
            {addedContent ? (
              <>
                {/* A phone has no room for a pill beside the figures. */}
                <span className="copy-mark text-ink-3 basis-full md:hidden">
                  {addedContent}
                </span>
                <Badge className="max-md:hidden">{addedContent}</Badge>
              </>
            ) : null}
          </span>
        </span>
      </TableCell>
      <TableCell className={figureCellClassName}>
        {attributes?.damage_class ? (
          <MoveCategoryIcon
            damageClass={attributes.damage_class}
            className="mx-auto"
          />
        ) : (
          <MissingValue />
        )}
      </TableCell>
      <TableCell className={figureCellClassName}>
        {formatPokemonDetailLearnsetValue(attributes?.power) ?? (
          <MissingValue />
        )}
      </TableCell>
      {facts.accuracy ? (
        <TableCell className={figureCellClassName}>
          {formatPokemonDetailLearnsetValue(attributes?.accuracy) ?? (
            <MissingValue />
          )}
          {attributes?.accuracy ? (
            <span className="max-md:sr-only">%</span>
          ) : null}
        </TableCell>
      ) : null}
      {facts.pp ? (
        <TableCell className={figureCellClassName}>
          {formatPokemonDetailLearnsetValue(attributes?.pp) ?? <MissingValue />}
        </TableCell>
      ) : null}
      {showsEffect ? (
        <TableCell className="text-ink-2 pr-4 pl-6 whitespace-normal">
          {effect}
        </TableCell>
      ) : null}
      {endsInSpace ? <TableCell aria-hidden /> : null}
    </TableRow>
  );
};

/*
 * A learnset's moves: how each is learned, its name, then its figures right
 * beside it, centred under their titles, and what it does last, where its
 * length moves nothing else. Phones and tablets have no room for those words,
 * so the name opens the move's tip instead. A fact the game doesn't have (PP
 * in Legends: Z-A) has no column.
 */
export const PokemonDetailLearnsetTable = ({
  learnsets,
  versionGroupId,
}: {
  learnsets: PokemonLearnsetSummary[];
  /* The game the moves are read in. */
  versionGroupId: number | null;
}) => {
  const facts = getMoveFactSupport(versionGroupId);
  const isPhone = useIsMobile();
  const showsEffect = !useBottomSheetLayout() && facts.effect;
  /*
   * With no words last, the room left stays at the end, so the figures keep
   * their place beside the name in every game.
   */
  const endsInSpace = !isPhone && !showsEffect;

  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead
            narrow="hide"
            className="w-16.5 pr-0 pl-1.5 md:w-22 md:pl-4"
          >
            How
          </TableHead>
          {/* On a phone the name takes the room the figures leave. */}
          <TableHead className="px-0.5 max-[379px]:pl-1.5 md:w-54 md:px-2.5">
            Move
          </TableHead>
          <TableHead className={`w-7 md:w-24 ${figureHeadClassName}`}>
            <ShortTitle short="Cat." title="Category" />
          </TableHead>
          <TableHead className={`w-8.5 md:w-20 ${figureHeadClassName}`}>
            <ShortTitle short="Pow." title="Power" />
          </TableHead>
          {facts.accuracy ? (
            <TableHead className={`w-8 md:w-22 ${figureHeadClassName}`}>
              <ShortTitle short="Acc." title="Accuracy" />
            </TableHead>
          ) : null}
          {facts.pp ? (
            <TableHead className={`w-6.5 md:w-16 ${figureHeadClassName}`}>
              PP
            </TableHead>
          ) : null}
          {showsEffect ? (
            <TableHead className="pr-4 pl-6">What it does</TableHead>
          ) : null}
          {endsInSpace ? <TableHead aria-hidden /> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {learnsets.map((learnset) => (
          <LearnsetRow
            key={[
              learnset.learnset.id,
              learnset.learnset.move_id,
              learnset.learnset.learn_method_id,
              learnset.learnset.target_version_group_id,
            ].join("-")}
            endsInSpace={endsInSpace}
            facts={facts}
            learnset={learnset}
            showsEffect={showsEffect}
          />
        ))}
      </TableBody>
    </Table>
  );
};

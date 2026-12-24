"use client";

import { tourTarget } from "@/config/tour";
import type {
  TeamAnalysisCoverageRow,
  TeamAnalysisCoverageHit,
} from "@/modules/mainline/features/plays/hub/views/team/team-analysis/types";
import { TypeCoverageChip } from "@/modules/mainline/shared/components/type-coverage-chip";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeMark } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import {
  TipBody,
  TipCard,
  TipChip,
  TipHead,
  TipNote,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import { useHoverFocus } from "@/shared/hooks/use-hover-focus";
import {
  getHoverFocusClassName,
  isOutsideKeyFocus,
} from "@/shared/utils/hover-focus";

/* Each move on its own line: its type, its name, and STAB when the user shares its type. */
const HitMoves = ({ hit }: { hit: TeamAnalysisCoverageHit }) => (
  <span className="mt-0.5 grid gap-0.5">
    {hit.moves.map((move, index) => (
      <span key={index} className="flex items-center gap-1.5">
        {isPokemonTypeSlug(move.typeSlug) ? (
          <PokemonTypeMark
            type={move.typeSlug}
            className="size-4 shrink-0"
            iconClassName="size-2.5"
          />
        ) : null}
        <span>{move.name}</span>
        {move.stab ? <TipChip>STAB</TipChip> : null}
      </span>
    ))}
  </span>
);

/*
 * Who hits this type and with what, or that nothing does. A move of its
 * user's own type wears the STAB chip, with no line spelling STAB out: the
 * tip shows the moves, and a player reading move coverage knows the word.
 */
export const CoverageTip = ({ row }: { row: TeamAnalysisCoverageRow }) => {
  const typeSlug = isPokemonTypeSlug(row.defendingType.slug)
    ? row.defendingType.slug
    : null;

  return (
    <TipCard tint={getPokemonTypeColour(typeSlug)}>
      <TipHead
        leading={
          typeSlug ? (
            <PokemonTypeMark
              type={typeSlug}
              className="size-9 shrink-0"
              iconClassName="size-4.5"
            />
          ) : undefined
        }
        name={row.defendingType.name}
        sub={
          row.moveCount
            ? `${row.moveCount} ${row.moveCount === 1 ? "move hits" : "moves hit"} it super effectively`
            : "Nothing hits it super effectively"
        }
        trailing={
          <TipChip tone={row.moveCount ? "ok" : "warn"}>
            {row.moveCount ? "Covered" : "Open"}
          </TipChip>
        }
      />
      <TipBody>
        {row.hits.length ? (
          <TipRows>
            {row.hits.map((hit) => (
              <TipRow
                key={hit.memberId}
                detail={<HitMoves hit={hit} />}
                leading={
                  <PokemonAvatar
                    decorative
                    name={hit.memberName}
                    className="size-8 shrink-0"
                    imageUrl={hit.imageUrl}
                    typeSlugs={hit.typeSlugs}
                  />
                }
                name={hit.memberName}
              />
            ))}
          </TipRows>
        ) : (
          <TipNote>
            None of your recorded damaging moves is strong against it.
          </TipNote>
        )}
      </TipBody>
    </TipCard>
  );
};

/*
 * The types your team's recorded damaging moves hit super effectively. Each
 * chip's number is how many of those moves do; hovering one picks it out,
 * dims the rest and says who hits it and with what.
 */
export const TeamAnalysisMoveCoverageSection = ({
  rows,
}: {
  rows: TeamAnalysisCoverageRow[];
}) => {
  const { focus, getFocusProps, scopeProps } = useHoverFocus<number>();
  const coveredCount = rows.filter((row) => row.moveCount > 0).length;

  return (
    <DetailSectionCard
      title="Move coverage"
      {...tourTarget("analysis-coverage")}
      headingLevel={3}
      aside={
        <>
          <b className="text-ink font-extrabold tabular-nums">
            {coveredCount} of {rows.length}
          </b>{" "}
          types hit super effectively
        </>
      }
    >
      <ul
        aria-label="Move coverage by type"
        className="flex flex-wrap gap-2"
        {...scopeProps}
      >
        {rows.map((row) => (
          <li
            key={row.defendingType.id}
            {...getFocusProps(row.defendingType.id)}
            className={getHoverFocusClassName(
              isOutsideKeyFocus(focus, row.defendingType.id),
            )}
          >
            <ExplanatoryTip
              side="top"
              trigger={
                <button
                  type="button"
                  className="focus-ring relative cursor-help rounded-full max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1 max-md:after:content-['']"
                />
              }
              content={<CoverageTip row={row} />}
            >
              <TypeCoverageChip
                type={row.defendingType}
                covered={row.moveCount > 0}
                count={row.moveCount}
                spoken={
                  row.moveCount > 0
                    ? `${row.moveCount} recorded ${row.moveCount === 1 ? "move" : "moves"}, from ${row.hits.map((hit) => hit.memberName).join(", ")}`
                    : "no recorded move"
                }
              />
            </ExplanatoryTip>
          </li>
        ))}
      </ul>
      <p className="text-ink-2 copy-meta mt-3">
        Each number counts your recorded damaging moves that hit that type super
        effectively. Hover, focus or tap a type to see which.
      </p>
    </DetailSectionCard>
  );
};

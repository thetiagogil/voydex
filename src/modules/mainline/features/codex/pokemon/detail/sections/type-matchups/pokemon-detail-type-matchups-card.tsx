import type { ReactNode } from "react";

import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import type {
  PokemonDetailTypeMatchup,
  PokemonDetailTypeMatchups,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/type-matchups/pokemon-detail-type-matchups-model";
import {
  PokemonTypeBadge,
  PokemonTypeMark,
} from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { cn } from "@/shared/utils/cn";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { MoreTip } from "@/shared/components/tips/more-tip";
import {
  TipBody,
  TipCard,
  TipHead,
  TipMarks,
} from "@/shared/components/tips/tip-parts";

type PokemonDetailTypeMatchupsCardProps = {
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  matchups: PokemonDetailTypeMatchups;
  pokemonName: string;
};

type MatchupTone = "resist" | "weak";

const MatchupChips = ({
  matchups,
  tone,
}: {
  matchups: PokemonDetailTypeMatchup[];
  tone: MatchupTone;
}) => {
  if (!matchups.length) {
    return <p className="copy-note text-ink-3 flex h-7 items-center">None</p>;
  }

  return (
    <ul className="flex flex-wrap gap-1.5">
      {matchups.map((matchup) => {
        const isQuadruple = tone === "weak" && matchup.multiplier >= 4;

        return (
          <IconTip
            key={matchup.attackingType}
            label={matchup.typeLabel}
            trigger={
              <li
                aria-label={`${matchup.typeLabel} ${matchup.multiplierLabel}`}
                className={cn(
                  "copy-label inline-flex items-center gap-1 rounded-full py-0.75 pr-2 pl-0.75",
                  isQuadruple ? "bg-danger-soft" : "bg-surface-2",
                )}
              >
                <PokemonTypeMark
                  type={matchup.attackingType}
                  className="size-6"
                  iconClassName="size-3.5"
                />
                <b
                  className={cn(
                    "pl-0.5 tabular-nums",
                    tone === "resist" && "text-ok",
                    tone === "weak" &&
                      (isQuadruple ? "text-danger-deep" : "text-danger"),
                  )}
                >
                  {matchup.multiplierLabel}
                </b>
              </li>
            }
          />
        );
      })}
    </ul>
  );
};

/* A closed row's answer: what hits it hard, as type marks, the worst first. */
const WeaknessSummary = ({
  weaknesses,
}: {
  weaknesses: PokemonDetailTypeMatchup[];
}) => {
  if (!weaknesses.length) {
    return "No weaknesses";
  }

  return (
    <span className="flex items-center gap-1">
      Weak to
      <span aria-hidden className="flex items-center gap-0.5 pl-0.5">
        {weaknesses.map((matchup) => (
          <PokemonTypeMark
            key={matchup.attackingType}
            type={matchup.attackingType}
            className="size-5"
            iconClassName="size-3"
          />
        ))}
      </span>
      <span className="sr-only">
        {weaknesses.map((matchup) => matchup.typeLabel).join(", ")}
      </span>
    </span>
  );
};

const MatchupRow = ({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) => {
  return (
    <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[96px_minmax(0,1fr)]">
      <dt className="text-ink-2 copy-mark pt-1.5">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
};

/*
 * v3's matchups, compact: what hurts and what doesn't as type marks with
 * their multiplier (the type's name on hover and read out), then how many
 * types hit normally, a count that opens them.
 */
export const PokemonDetailTypeMatchupsCard = ({
  layout,
  matchups,
  pokemonName,
}: PokemonDetailTypeMatchupsCardProps) => {
  const { immunities, neutral, resistances, weaknesses } = matchups;

  return (
    <DetailSectionCard
      id="type-matchups"
      title="Type matchups"
      aside={`When ${pokemonName} is hit`}
      contentClassName="flex flex-1 flex-col"
      layout={layout}
      summary={<WeaknessSummary weaknesses={weaknesses} />}
    >
      {/* The rows share the card's height beside Base stats. */}
      <dl className="flex flex-1 flex-col justify-between">
        <MatchupRow label="Weak to">
          <MatchupChips matchups={weaknesses} tone="weak" />
        </MatchupRow>
        <MatchupRow label="Resists">
          <MatchupChips matchups={resistances} tone="resist" />
        </MatchupRow>
        {/* Always shown, saying "None" when it has none, so every entry reads the same four rows. */}
        <MatchupRow label="Immune to">
          <MatchupChips matchups={immunities} tone="resist" />
        </MatchupRow>
        {neutral.length ? (
          <MatchupRow label="Normal">
            <p className="copy-note text-ink-2 flex h-7 items-center">
              {/* The count opens the types it stands for. */}
              <MoreTip
                count={neutral.length}
                content={
                  <TipCard>
                    <TipHead
                      name="Normal damage"
                      sub={`These hit ${pokemonName} for 1×`}
                    />
                    <TipBody>
                      <TipMarks>
                        {neutral.map((matchup) => (
                          <PokemonTypeBadge
                            key={matchup.attackingType}
                            type={matchup.attackingType}
                            label={matchup.typeLabel}
                            size="sm"
                          />
                        ))}
                      </TipMarks>
                    </TipBody>
                  </TipCard>
                }
              >
                {neutral.length === 1
                  ? "1 other type"
                  : `${neutral.length} other types`}
              </MoreTip>
            </p>
          </MatchupRow>
        ) : null}
      </dl>
    </DetailSectionCard>
  );
};

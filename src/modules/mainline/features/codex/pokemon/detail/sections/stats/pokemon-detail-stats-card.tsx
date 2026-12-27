import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import {
  getPokemonDetailStatsTotal,
  POKEMON_DETAIL_STAT_BAR_FULL_AT,
  POKEMON_DETAIL_STAT_TOTAL_FULL_AT_EACH,
  type PokemonDetailStat,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-model";
import { Meter } from "@/shared/components/ui/meter";
import { cn } from "@/shared/utils/cn";

type PokemonDetailStatsCardProps = {
  /* The open game, only when the generation's games give different stats. */
  gameName?: string;
  generationName: string;
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  stats: PokemonDetailStat[];
};

/*
 * A phone's closed row: every stat on one line, three letters over its value
 * (its name to a screen reader), the best one bold as in the open card.
 */
const StatsSummary = ({
  best,
  gameName,
  stats,
}: {
  best: number;
  gameName?: string;
  stats: PokemonDetailStat[];
}) => (
  <>
    <span className="grid auto-cols-fr grid-flow-col">
      {stats.map((stat, index) => (
        <span key={stat.key} className="flex flex-col">
          {index ? <span className="sr-only">, </span> : null}
          <span aria-hidden>{stat.short}</span>
          <span className="sr-only">{stat.name} </span>
          <span
            className={cn(
              "text-ink tabular-nums",
              stat.value === best ? "font-extrabold" : "font-semibold",
            )}
          >
            {stat.value}
          </span>
        </span>
      ))}
    </span>
    {gameName ? <span className="mt-0.5 block"> In {gameName}</span> : null}
  </>
);

/*
 * Base stats as v3's bars in the app's bar colour (the Poké Mart blue, as
 * every bar), in tight rows; the best stat reads bold. The total sits in the
 * same columns with its own bar in the blue's deep shade.
 */
export const PokemonDetailStatsCard = ({
  gameName,
  generationName,
  layout,
  stats,
}: PokemonDetailStatsCardProps) => {
  const best = Math.max(...stats.map((stat) => stat.value));
  const total = getPokemonDetailStatsTotal(stats);

  return (
    <DetailSectionCard
      id="base-stats"
      title="Base stats"
      aside={gameName ?? generationName}
      layout={layout}
      /* A phone's row has no aside: it names the game shut and open. */
      summary={<StatsSummary best={best} gameName={gameName} stats={stats} />}
      description={layout === "row" && gameName ? `In ${gameName}` : undefined}
    >
      <div>
        {stats.map((stat) => (
          <div
            key={stat.key}
            className="grid grid-cols-[64px_36px_minmax(0,1fr)] items-center gap-2 py-1 sm:grid-cols-[78px_44px_minmax(0,1fr)] sm:gap-3"
          >
            <span
              className={cn(
                "copy-note",
                stat.value === best ? "text-ink font-extrabold" : "text-ink-2",
              )}
            >
              {stat.label}
            </span>
            <span
              className={cn(
                "text-right tabular-nums",
                stat.value === best ? "font-extrabold" : "font-semibold",
              )}
            >
              {stat.value}
            </span>
            <Meter
              aria-label={`${stat.label} base stat`}
              fill="var(--progress)"
              max={POKEMON_DETAIL_STAT_BAR_FULL_AT}
              value={stat.value}
              valueText={String(stat.value)}
            />
          </div>
        ))}
      </div>
      {/* The total in the same columns, its bar in the blue's deep shade. */}
      <div className="mt-1.5 grid grid-cols-[64px_36px_minmax(0,1fr)] items-center gap-2 pt-2 sm:grid-cols-[78px_44px_minmax(0,1fr)] sm:gap-3">
        <span className="copy-strong text-ink">Total</span>
        <span className="text-right font-extrabold tabular-nums">{total}</span>
        <Meter
          aria-label="Base stat total"
          fill="var(--calm-ink)"
          max={stats.length * POKEMON_DETAIL_STAT_TOTAL_FULL_AT_EACH}
          value={total}
          valueText={String(total)}
        />
      </div>
    </DetailSectionCard>
  );
};

import type { ReactNode } from "react";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { PokemonDetailMechanicNoteCard } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-mechanic-note";
import type { PokemonDetailMechanicNote } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-mechanic-notes";
import {
  formatEvYield,
  type PokemonDetailTraining,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-training";
import {
  formatRatioPercent,
  getPokemonDetailGenderRatio,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-gender-ratio";
import { CodexPendingValue } from "@/modules/mainline/features/codex/shared/components/codex-pending-value";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import type { EggGroup } from "@/modules/reference/types";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { cn } from "@/shared/utils/cn";
import { Meter } from "@/shared/components/ui/meter";
import { FactRow } from "@/shared/components/surfaces/fact-row";

type PokemonDetailBreedingCardProps = {
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  /* Its egg groups, in slot order; every form has them from Generation II. */
  eggGroups: EggGroup[];
  /* Egg cycles until its egg hatches. */
  eggCycles: number;
  /* How many of every eight are female; null for a genderless species. */
  femaleRatioEighths: number | null;
  /* False before Generation II, which has no gender. */
  hasGender: boolean;
  /* In place of eggs when the game has none, with the entry where they arrive. */
  note: PokemonDetailMechanicNote | null;
  noteHref?: string | null;
};

const Fact = ({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) => {
  /* One fact as a tile, the same tile an ability takes beside it. */
  return (
    <div className={cn("tile min-w-0", className)}>
      <dt className="text-ink-2 copy-mark">{label}</dt>
      <dd className="copy-strong mt-0.5">{children}</dd>
    </div>
  );
};

type PokemonDetailTrainingCardProps = {
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  /* In place of the values when the form arrives after this game. */
  note: PokemonDetailMechanicNote | null;
  noteHref?: string | null;
  /* The values this game reads for the form; null when it has none by then. */
  training: PokemonDetailTraining | null;
};

/*
 * What defeating and raising it gives in this game: the EV yield where the
 * game counts one (not Let's Go or Legends: Arceus, nor Generation I and II),
 * the catch rate, base friendship (none in Generation I), base experience
 * and the growth rate with what level 100 takes on it. A form the game
 * doesn't have yet shows the note with the generation it arrives in.
 */
export const PokemonDetailTrainingCard = ({
  layout,
  note,
  noteHref,
  training,
}: PokemonDetailTrainingCardProps) => {
  if (!training && note) {
    return (
      <DetailSectionCard
        id="training"
        title="Training"
        layout={layout}
        summary="Not in this game yet"
      >
        <PokemonDetailMechanicNoteCard arrivesHref={noteHref} note={note} />
      </DetailSectionCard>
    );
  }

  return (
    <DetailSectionCard
      id="training"
      title="Training"
      layout={layout}
      summary={
        training ? (
          <FactRow
            wrap={false}
            facts={[
              `Catch rate ${training.catchRate}`,
              training.growthRate?.name,
            ]}
          />
        ) : (
          "Not recorded yet"
        )
      }
    >
      <dl className="grid grid-cols-2 gap-2">
        {training?.evYield ? (
          <Fact label="EV yield">
            {training.evYield.length ? formatEvYield(training.evYield) : "None"}
          </Fact>
        ) : null}
        <Fact label="Catch rate">
          {training ? training.catchRate : <CodexPendingValue />}
        </Fact>
        {training?.baseFriendship !== null ? (
          <Fact label="Base friendship">
            {training ? training.baseFriendship : <CodexPendingValue />}
          </Fact>
        ) : null}
        <Fact label="Base experience">
          {training ? training.baseExperience : <CodexPendingValue />}
        </Fact>
        {/* Its own row: the total at level 100 is too long for half a card. */}
        <Fact label="Growth rate" className="col-span-2">
          {training?.growthRate ? (
            <>
              {training.growthRate.name}
              <span className="text-ink-2 copy-meta block">
                {training.growthRate.levelOneHundredExperience.toLocaleString(
                  "en",
                )}{" "}
                Exp. at level 100
              </span>
            </>
          ) : (
            <CodexPendingValue />
          )}
        </Fact>
      </dl>
    </DetailSectionCard>
  );
};

/*
 * The gender ratio: the split in words over a bar of the male share (v3's
 * ratio bar), or one symbol and word for a single gender or none.
 */
const GenderRatio = ({
  femaleRatioEighths,
}: {
  femaleRatioEighths: number | null;
}) => {
  const ratio = getPokemonDetailGenderRatio(femaleRatioEighths);

  if (ratio.kind === "genderless") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <GenderIcon gender="genderless" />
        Genderless
      </span>
    );
  }

  if (ratio.kind === "single") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <GenderIcon gender={ratio.gender} />
        {ratio.gender === "male" ? "Male only" : "Female only"}
      </span>
    );
  }

  const male = formatRatioPercent(ratio.malePercent);
  const female = formatRatioPercent(ratio.femalePercent);

  /* The symbols say which is which, so each side is a symbol and a figure. */
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between gap-3 whitespace-nowrap">
        <span className="inline-flex items-center gap-1">
          <GenderIcon gender="male" />
          {male}%<span className="sr-only"> male</span>
        </span>
        <span className="inline-flex items-center gap-1">
          {female}%<span className="sr-only"> female</span>
          <GenderIcon gender="female" />
        </span>
      </span>
      <Meter
        aria-label="Share that is male"
        fill="var(--calm-ink)"
        value={ratio.malePercent}
        valueText={`${male}% male, ${female}% female`}
      />
    </div>
  );
};

/*
 * Eggs and gender as fact tiles, like Training's. A game without eggs shows
 * the note in their place, keeping Gender where the game has it (Let's Go).
 */
export const PokemonDetailBreedingCard = ({
  eggCycles,
  eggGroups,
  femaleRatioEighths,
  hasGender,
  layout,
  note,
  noteHref,
}: PokemonDetailBreedingCardProps) => {
  return (
    <DetailSectionCard
      id="breeding"
      title="Breeding"
      contentClassName="flex flex-col gap-2"
      layout={layout}
      summary={
        note ? (
          "No eggs in this game"
        ) : (
          <FactRow
            wrap={false}
            facts={[
              eggGroups.map((eggGroup) => eggGroup.name).join(" and "),
              `${eggCycles} egg cycles`,
            ]}
          />
        )
      }
    >
      {note ? (
        <PokemonDetailMechanicNoteCard arrivesHref={noteHref} note={note} />
      ) : null}
      {!note || hasGender ? (
        <dl className="grid grid-cols-2 gap-2">
          {note ? null : (
            <>
              <Fact label="Egg groups">
                {/* Groups from a fixed list, one badge each. */}
                <span className="flex flex-wrap gap-1.5">
                  {eggGroups.map((eggGroup) => (
                    <StatusBadge key={eggGroup.name} dot={false}>
                      {eggGroup.name}
                    </StatusBadge>
                  ))}
                </span>
              </Fact>
              <Fact label="Egg cycles">{eggCycles}</Fact>
            </>
          )}
          {hasGender ? (
            <Fact label="Gender" className="col-span-2">
              <GenderRatio femaleRatioEighths={femaleRatioEighths} />
            </Fact>
          ) : null}
        </dl>
      ) : null}
    </DetailSectionCard>
  );
};

import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import type { PokemonDetailAbilitySlot } from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-abilities-model";
import type {
  PokemonDetailDexNumber,
  PokemonDetailDexNumberGroup,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-dex-numbers";
import type { PokemonDetailMechanicNote } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-mechanic-notes";
import {
  formatRatioPercent,
  getPokemonDetailGenderRatio,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-gender-ratio";
import {
  formatEvYield,
  type PokemonDetailTraining,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-training";
import { formatGenerationName } from "@/modules/reference/features/games/utils/game-display";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import type { EggGroup } from "@/modules/reference/types";
import { Link } from "@/shared/components/actions/link";
import { TextLink } from "@/shared/components/actions/text-link";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { LabelledFact } from "@/shared/components/surfaces/labelled-fact";

/* What stands in a row for something the game doesn't have. */
export type PokemonDetailAbsence = {
  /* The entry in the generation it arrives in, when the Pokémon is there. */
  href: string | null;
  note: PokemonDetailMechanicNote;
};

type PokemonDetailDetailsCardProps = {
  abilities: PokemonDetailAbilitySlot[];
  abilitiesAbsence: PokemonDetailAbsence | null;
  breeding: {
    /* Egg cycles until its egg hatches. */
    eggCycles: number;
    /* Its egg groups, in slot order. */
    eggGroups: EggGroup[];
    /* How many of every eight are female; null for a genderless species. */
    femaleRatioEighths: number | null;
    /* False before Generation II, which has no gender. */
    hasGender: boolean;
  };
  /* Set where the game has no eggs. Let's Go still has gender. */
  breedingAbsence: PokemonDetailAbsence | null;
  dexNumbers: PokemonDetailDexNumberGroup[];
  /* `row` on a phone, where the entry lists its sections as rows that open. */
  layout?: DetailSectionLayout;
  /* The values this game reads for the form; null when it has none by then. */
  training: PokemonDetailTraining | null;
  /* Set for a form the open game is before. */
  trainingAbsence: PokemonDetailAbsence | null;
};

/* One of the card's four rows: its name at the left, over its facts on a small screen. */
const DetailsRow = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) => (
  <div className="grid gap-3 py-5 first:pt-0 last:pb-0 lg:grid-cols-[144px_minmax(0,1fr)] lg:gap-6">
    <h3 className="copy-strong text-ink font-sans tracking-normal">{title}</h3>
    {children}
  </div>
);

/* Every row's facts stand on the same six columns, so they line up. */
const Facts = ({ children }: { children: ReactNode }) => (
  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-6">
    {children}
  </dl>
);

const Quiet = ({ children }: { children: ReactNode }) => (
  <p className="copy-note text-ink-2">{children}</p>
);

/* "Start in Generation III", the generation a link to the entry there. */
const Absence = ({
  absence: { href, note },
}: {
  absence: PokemonDetailAbsence;
}) => {
  if (!note.arrivesIn) {
    return <Quiet>{note.text}</Quiet>;
  }

  const generation = formatGenerationName(note.arrivesIn);

  return (
    <Quiet>
      {note.text}{" "}
      {href ? <TextLink href={href}>{generation}</TextLink> : generation}
    </Quiet>
  );
};

const AbilityFacts = ({
  abilities,
}: {
  abilities: PokemonDetailAbilitySlot[];
}) => (
  <Facts>
    {abilities.map((slot) => (
      <LabelledFact
        key={`${slot.token}-${slot.ability.id}`}
        className="col-span-2"
        label={slot.label}
        detail={slot.effectSummary ?? "What it does isn't recorded yet."}
      >
        {slot.ability.name}
      </LabelledFact>
    ))}
  </Facts>
);

const TrainingFacts = ({ training }: { training: PokemonDetailTraining }) => (
  <Facts>
    {training.evYield ? (
      <LabelledFact label="EV yield">
        {training.evYield.length ? formatEvYield(training.evYield) : "None"}
      </LabelledFact>
    ) : null}
    <LabelledFact label="Catch rate">{training.catchRate}</LabelledFact>
    {training.baseFriendship === null ? null : (
      <LabelledFact label="Base friendship">
        {training.baseFriendship}
      </LabelledFact>
    )}
    <LabelledFact label="Base experience">
      {training.baseExperience}
    </LabelledFact>
    {training.growthRate ? (
      <LabelledFact
        className="col-span-2"
        label="Growth rate"
        detail={`${training.growthRate.levelOneHundredExperience.toLocaleString("en")} Exp. at level 100`}
      >
        {training.growthRate.name}
      </LabelledFact>
    ) : null}
  </Facts>
);

/* The split as a symbol and a figure each, or one symbol and its word. */
const GenderRatio = ({
  femaleRatioEighths,
}: {
  femaleRatioEighths: number | null;
}) => {
  const ratio = getPokemonDetailGenderRatio(femaleRatioEighths);

  if (ratio.kind === "genderless") {
    return (
      <>
        <GenderIcon gender="genderless" />
        Genderless
      </>
    );
  }

  if (ratio.kind === "single") {
    return (
      <>
        <GenderIcon gender={ratio.gender} />
        {ratio.gender === "male" ? "Male only" : "Female only"}
      </>
    );
  }

  return (
    <FactRow
      facts={(
        [
          ["male", ratio.malePercent],
          ["female", ratio.femalePercent],
        ] as const
      ).map(([gender, percent]) => (
        <span key={gender} className="inline-flex items-center gap-1">
          <GenderIcon gender={gender} />
          {formatRatioPercent(percent)}%
          <span className="sr-only"> {gender}</span>
        </span>
      ))}
    />
  );
};

const BreedingFacts = ({
  breeding: { eggCycles, eggGroups, femaleRatioEighths, hasGender },
  hasEggs,
}: {
  breeding: PokemonDetailDetailsCardProps["breeding"];
  hasEggs: boolean;
}) => (
  <Facts>
    {hasGender ? (
      <LabelledFact className="col-span-2" label="Gender">
        <GenderRatio femaleRatioEighths={femaleRatioEighths} />
      </LabelledFact>
    ) : null}
    {hasEggs ? (
      <>
        <LabelledFact
          className="col-span-2"
          label={eggGroups.length > 1 ? "Egg groups" : "Egg group"}
        >
          {eggGroups.map((group) => group.name).join(" and ")}
        </LabelledFact>
        <LabelledFact label="Egg cycles">{eggCycles}</LabelledFact>
      </>
    ) : (
      <LabelledFact className="col-span-2" label="Eggs">
        None in this game
      </LabelledFact>
    )}
  </Facts>
);

/* A number opens its Pokédex, on the games it is for. */
const DexNumberLink = ({
  children,
  number,
}: {
  children: ReactNode;
  number: PokemonDetailDexNumber;
}) => (
  <Link
    href={appRoutes.codexVersionGroupPokedex(
      number.versionGroupSlug,
      number.pokedexSlug,
    )}
    className="hover:text-link focus-ring rounded-xs whitespace-nowrap tabular-nums underline-offset-3 hover:underline"
  >
    {children}
  </Link>
);

const DexNumberFacts = ({
  groups,
}: {
  groups: PokemonDetailDexNumberGroup[];
}) => {
  const [first] = groups;

  if (first?.gameName === null) {
    return (
      <Facts>
        {first.numbers.map((number) => (
          <LabelledFact key={number.key} label={number.name}>
            <DexNumberLink number={number}>{number.numberLabel}</DexNumberLink>
          </LabelledFact>
        ))}
      </Facts>
    );
  }

  /* A line a game, on the same six columns. */
  return (
    <dl className="flex flex-col gap-3 md:gap-2">
      {groups.map(({ gameName, numbers }) => (
        <div key={gameName} className="grid gap-x-6 gap-y-0.5 md:grid-cols-6">
          <dt className="text-ink-2 copy-label flex min-h-6 items-center md:col-span-2">
            {gameName}
          </dt>
          <dd className="text-15 leading-6 md:col-span-4">
            <FactRow
              divide="line"
              facts={numbers.map((number) => (
                <DexNumberLink key={number.key} number={number}>
                  <span className="text-ink-2 font-semibold">
                    {number.name}
                  </span>{" "}
                  <b className="font-extrabold">{number.numberLabel}</b>
                </DexNumberLink>
              ))}
            />
          </dd>
        </div>
      ))}
    </dl>
  );
};

/*
 * The facts about the Pokémon in this game that fit in a line each: its
 * abilities, its training values, its breeding and its regional Pokédex
 * numbers, one row each with its name at the left. A row keeps its place in
 * every game, and what a game doesn't have is one line in it.
 */
export const PokemonDetailDetailsCard = ({
  abilities,
  abilitiesAbsence,
  breeding,
  breedingAbsence,
  dexNumbers,
  layout,
  training,
  trainingAbsence,
}: PokemonDetailDetailsCardProps) => (
  <DetailSectionCard
    id="details"
    title="Details"
    layout={layout}
    summaryLabel={
      abilities.length > 1
        ? "abilities"
        : abilities.length
          ? "ability"
          : undefined
    }
    summary={
      abilities.length ? (
        <FactRow
          divide="line"
          facts={abilities.map((slot) => slot.ability.name)}
        />
      ) : training ? (
        <FactRow
          wrap={false}
          facts={[
            `Catch rate ${training.catchRate}`,
            training.growthRate ? `${training.growthRate.name} growth` : null,
          ]}
        />
      ) : (
        "Not recorded yet"
      )
    }
  >
    <div className="divide-line divide-y">
      <DetailsRow title="Abilities">
        {abilitiesAbsence ? (
          <Absence absence={abilitiesAbsence} />
        ) : abilities.length ? (
          <AbilityFacts abilities={abilities} />
        ) : (
          <Quiet>Not recorded yet</Quiet>
        )}
      </DetailsRow>
      <DetailsRow title="Training">
        {training ? (
          <TrainingFacts training={training} />
        ) : trainingAbsence ? (
          <Absence absence={trainingAbsence} />
        ) : (
          <Quiet>Not recorded yet</Quiet>
        )}
      </DetailsRow>
      <DetailsRow title="Breeding">
        {breedingAbsence && !breeding.hasGender ? (
          <Absence absence={breedingAbsence} />
        ) : (
          <BreedingFacts breeding={breeding} hasEggs={!breedingAbsence} />
        )}
      </DetailsRow>
      {dexNumbers.length ? (
        <DetailsRow title="Pokédex numbers">
          <DexNumberFacts groups={dexNumbers} />
        </DetailsRow>
      ) : null}
    </div>
  </DetailSectionCard>
);

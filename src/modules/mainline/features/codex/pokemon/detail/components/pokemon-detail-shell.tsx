import { getPokemonDetailAbilitySlots } from "@/modules/mainline/features/codex/pokemon/detail/sections/abilities/pokemon-detail-abilities-model";
import { PokemonDetailAbilitiesCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/abilities/pokemon-detail-abilities-card";
import { PokemonDetailAvailabilityCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-card";
import { getPokemonDetailWhereToFindRows } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import { PokemonDetailEvolutionSection } from "@/modules/mainline/features/codex/pokemon/detail/sections/evolution/pokemon-detail-evolution-section";
import { getVersionGroupFamilyIds } from "@/modules/reference/features/games/domain/version-groups";
import { PokemonDetailHero } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero";
import { PokemonDetailLaterSectionsNote } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-later-sections-note";
import { PokemonDetailPokedexEntryCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-pokedex-entry-card";
import {
  getPokemonDetailHeroEyebrow,
  getPokemonDetailHeroSentence,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero-model";
import { PokemonDetailLearnsetsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnsets-card";
import { PokemonDetailPokedexNumbersCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/pokedex-numbers/pokemon-detail-pokedex-numbers-card";
import { getPokemonDetailPokedexNumbers } from "@/modules/mainline/features/codex/pokemon/detail/sections/pokedex-numbers/pokemon-detail-pokedex-numbers-model";
import { PokemonDetailSectionBar } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-section-bar";
import { PokemonDetailTrail } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-trail";
import { PokemonDetailStatsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-card";
import { getPokemonDetailStats } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-model";
import { getFormFemaleRatioEighths } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-gender-ratio";
import {
  getPokemonDetailTrainingArrival,
  selectPokemonDetailTrainingRow,
  toPokemonDetailTraining,
  type PokemonDetailTraining,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-training";
import {
  PokemonDetailBreedingCard,
  PokemonDetailTrainingCard,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/training/pokemon-detail-training-card";
import { PokemonDetailTypeMatchupsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/type-matchups/pokemon-detail-type-matchups-card";
import {
  getPokemonDetailDefendingTypes,
  getPokemonDetailTypeMatchups,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/type-matchups/pokemon-detail-type-matchups-model";
import type { ResolvedPokemonDetailScope } from "@/modules/mainline/features/codex/pokemon/detail/types";
import {
  getPokemonDetailFormImageAlt,
  getPokemonDetailFormImageUrl,
  getPokemonDetailFormShinyImageUrl,
  getPokemonDetailFormOptions,
  getPokemonDetailFormTypeSlug,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-form-display";
import {
  getPokemonDetailGenerationGameNames,
  getPokemonDetailGenerationOptions,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-generation-navigation";
import { selectPokemonDetailPokedexTexts } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-pokedex-text";
import { getVersionGroupShortName } from "@/modules/reference/features/games/utils/game-display";
import {
  gameMechanics,
  getGameMechanicAbsence,
  supportsGameMechanic,
} from "@/modules/reference/features/games/domain/game-mechanics";
import {
  getPokemonDetailMechanicNote,
  type PokemonDetailMechanicNote,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-mechanic-notes";
import {
  formatGenerationName,
  getGenerationNumeral,
} from "@/modules/reference/features/games/utils/game-display";
import type { EggGroup, PokemonDetailData } from "@/modules/reference/types";
import { DetailSectionRows } from "@/shared/components/surfaces/detail-section-rows";
import { PageBand } from "@/shared/components/page/page-band";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import {
  CodexFavouriteButton,
  CodexInYourPlays,
  CodexYourPlaysLink,
} from "@/modules/mainline/public-codex";

type PokemonDetailShellProps = {
  data: PokemonDetailData;
  scope: ResolvedPokemonDetailScope;
};

/* The form's training values as the open game reads them, with EVs only where it counts them. */
const getFormTraining = (
  data: PokemonDetailData,
  scope: ResolvedPokemonDetailScope,
): PokemonDetailTraining | null => {
  const formId = scope.form?.form.id;

  if (formId === undefined) return null;

  const row = selectPokemonDetailTrainingRow({
    formId,
    rows: data.trainingAttributes,
    versionGroupId: scope.versionGroup.versionGroup.id,
    versionGroups: data.versionGroups,
  });

  if (!row) return null;

  const training = toPokemonDetailTraining(row, data.growthRates);

  return supportsGameMechanic(scope.mechanics, gameMechanics.effortValues)
    ? training
    : { ...training, evYield: null };
};

/* For a form the open game is before: where its values start. */
const getFormTrainingNote = (
  data: PokemonDetailData,
  scope: ResolvedPokemonDetailScope,
): PokemonDetailMechanicNote | null => {
  const form = scope.form?.form;

  if (!form) return null;

  const arrivesIn = getPokemonDetailTrainingArrival({
    formId: form.id,
    rows: data.trainingAttributes,
    versionGroups: data.versionGroups,
  });

  return arrivesIn === null
    ? null
    : { arrivesIn, text: `${form.name} arrives in` };
};

/* The form's egg groups in slot order, from its attributes in this generation. */
const getFormEggGroups = (
  data: PokemonDetailData,
  scope: ResolvedPokemonDetailScope,
): EggGroup[] => {
  const attributes = scope.form?.attributes;
  const eggGroupIds = [
    attributes?.primary_egg_group_id,
    attributes?.secondary_egg_group_id,
  ];

  return eggGroupIds.flatMap((eggGroupId) => {
    const eggGroup = data.eggGroups.find((group) => group.id === eggGroupId);

    return eggGroup ? [eggGroup] : [];
  });
};

/* Where a phone remembers which of an entry's rows you keep open. */
const OPEN_ROWS_STORAGE_KEY = "voydex:codex-entry-rows";

/*
 * The Codex Pokémon entry, read by generation: the head and the hero on the
 * page's band, then quiet section cards, one a row but the two short ones,
 * with the learnset (the one section read per game) last before your Plays. Lively comes from the Pokémon's art and type colour only.
 */
export const PokemonDetailShell = ({
  data,
  scope,
}: PokemonDetailShellProps) => {
  const { form, generation } = scope;
  const isPhone = useIsMobile();
  /* A phone lists the sections as cards that open, one for each. */
  const layout = isPhone ? "row" : "card";
  const activeVersionGroup = scope.versionGroup.versionGroup;
  const pokemonName = form?.form.name ?? data.species.name;
  const typeSlug = getPokemonDetailFormTypeSlug(form);
  const stats = form?.attributes
    ? getPokemonDetailStats(form.attributes, generation.generation)
    : [];
  const defendingTypes = getPokemonDetailDefendingTypes(form?.typePair ?? null);
  const abilitySlots = supportsGameMechanic(
    scope.mechanics,
    gameMechanics.abilities,
  )
    ? getPokemonDetailAbilitySlots({
        abilities: data.abilities,
        abilityAttributes: data.abilityAttributes,
        attributes: form?.attributes ?? null,
        currentVersionGroup: activeVersionGroup,
        versionGroups: data.generationDetails.flatMap((detail) => {
          return detail.versionGroups;
        }),
      })
    : [];
  const pokedexNumbers = getPokemonDetailPokedexNumbers({
    scopedPokedexEntries: scope.generationPokedexEntries,
  });
  const formSlug = form && !form.form.is_default ? form.form.slug : null;
  /* Your Plays with this Pokémon, the entry's last section. */
  const inYourPlays = (
    <div id="in-your-plays">
      <CodexInYourPlays formSlug={formSlug} speciesSlug={data.species.slug} />
    </div>
  );
  const generationOptions = getPokemonDetailGenerationOptions(data, scope);
  /* The entry in another generation, for a note's "See it in Generation III". */
  const getGenerationHref = (generation: number | null) => {
    const numeral = generation
      ? getGenerationNumeral(formatGenerationName(generation))
      : null;

    return (
      generationOptions.find((option) => option.label === numeral)?.href ?? null
    );
  };
  const abilitiesNote = getPokemonDetailMechanicNote(
    getGameMechanicAbsence(scope.mechanics, gameMechanics.abilities),
    "abilities",
    getVersionGroupShortName(activeVersionGroup.name),
  );
  const trainingNote = getFormTrainingNote(data, scope);
  const breedingNote = getPokemonDetailMechanicNote(
    getGameMechanicAbsence(scope.mechanics, gameMechanics.breeding),
    "breeding",
    getVersionGroupShortName(activeVersionGroup.name),
  );

  const trainingFacts = getFormTraining(data, scope);
  const breedingHasGender = supportsGameMechanic(
    scope.mechanics,
    gameMechanics.pokemonGender,
  );
  /*
   * A phone leaves out a row that would only say the game doesn't have it:
   * training a form has no facts for yet, breeding in a game without eggs
   * or gender. One line after the cards says so.
   */
  const trainingLater = trainingFacts ? null : trainingNote;
  const breedingLater = breedingHasGender ? null : breedingNote;

  const abilities = (
    <PokemonDetailAbilitiesCard
      key="abilities"
      layout={layout}
      abilitySlots={abilitySlots}
      note={abilitiesNote}
      noteHref={getGenerationHref(abilitiesNote?.arrivesIn ?? null)}
    />
  );
  const training = (
    <PokemonDetailTrainingCard
      key="training"
      layout={layout}
      note={trainingNote}
      noteHref={getGenerationHref(trainingNote?.arrivesIn ?? null)}
      training={trainingFacts}
    />
  );
  const breeding = (
    <PokemonDetailBreedingCard
      key="breeding"
      layout={layout}
      eggCycles={data.species.egg_cycles}
      eggGroups={getFormEggGroups(data, scope)}
      femaleRatioEighths={getFormFemaleRatioEighths(
        form?.form.gender ?? null,
        data.species.female_ratio_eighths,
      )}
      hasGender={breedingHasGender}
      note={breedingNote}
      noteHref={getGenerationHref(breedingNote?.arrivesIn ?? null)}
    />
  );
  const statsCard = stats.length ? (
    <PokemonDetailStatsCard
      key="stats"
      layout={layout}
      generationName={generation.generation.name}
      gameName={
        scope.statsDifferByGame
          ? getVersionGroupShortName(activeVersionGroup.name)
          : undefined
      }
      stats={stats}
    />
  ) : null;
  const typeMatchups = defendingTypes.length ? (
    <PokemonDetailTypeMatchupsCard
      key="type-matchups"
      layout={layout}
      matchups={getPokemonDetailTypeMatchups({
        defendingTypes,
        generationOrder: generation.generation.sort_order,
      })}
      pokemonName={pokemonName}
    />
  ) : null;
  const evolution = (
    <PokemonDetailEvolutionSection
      key="evolution"
      layout={layout}
      activeFormId={form?.form.id ?? null}
      activeGenerationSortOrder={generation.generation.sort_order}
      activeSpeciesId={data.species.id}
      activeVersionGroupIds={getVersionGroupFamilyIds(
        activeVersionGroup,
        data.generationDetails.flatMap((detail) => detail.versionGroups),
      )}
      activeVersionGroupSlug={activeVersionGroup.slug}
      family={data.evolutionFamily}
    />
  );
  const pokedexNumbersCard = pokedexNumbers.length ? (
    <PokemonDetailPokedexNumbersCard
      key="pokedex-numbers"
      layout={layout}
      numbers={pokedexNumbers}
    />
  ) : null;
  const whereToFind = (
    <PokemonDetailAvailabilityCard
      key="where-to-find"
      layout={layout}
      compact={isPhone}
      pokemon={{
        imageUrl: getPokemonDetailFormImageUrl(form, "sm"),
        name: pokemonName,
        typeSlug,
      }}
      /* Each group's rows; a phone opens on the group the entry is read in. */
      groups={scope.generationAvailability.map(
        ({ availability, encounters, versionGroup }) => ({
          isOpen: versionGroup.versionGroup.id === activeVersionGroup.id,
          rows: getPokemonDetailWhereToFindRows({
            availability,
            encounters,
            listWhenAbsent: scope.generationAvailability.some(
              (group) => group.availability.length > 0,
            ),
            versionGroup,
          }),
        }),
      )}
      scopeName={generation.generation.name}
    />
  );
  const learnset = (
    <PokemonDetailLearnsetsCard
      layout={layout}
      groups={scope.generationLearnsets.map(
        ({ isFound, learnsets, versionGroup }) => ({
          disabled: !isFound,
          label: getVersionGroupShortName(versionGroup.versionGroup.name),
          learnsets,
          slug: versionGroup.versionGroup.slug,
        }),
      )}
      initialSlug={activeVersionGroup.slug}
      /* A phone opens on what it learns by level, the question mid game. */
      key={isPhone ? "phone" : "wide"}
      opensOnLevelUp={isPhone}
    />
  );

  /* A phone's line after its cards for the sections this game doesn't have. */
  const laterNote = (notes: PokemonDetailMechanicNote[]) =>
    notes.length ? (
      <PokemonDetailLaterSectionsNote
        sections={notes.map((note) => ({
          href: getGenerationHref(note.arrivesIn),
          note,
        }))}
      />
    ) : undefined;
  const pokedexEntries = selectPokemonDetailPokedexTexts({
    defaultFormId:
      data.forms.find((item) => item.form.is_default)?.form.id ??
      data.species.id * 100,
    formId: scope.form?.form.id ?? data.species.id * 100,
    games: scope.versionGroup.games,
    texts: data.pokedexTexts,
  });
  const heroSentence = getPokemonDetailHeroSentence({ form, stats });

  return (
    <div className="flex min-w-0 flex-col">
      <PokemonDetailSectionBar
        imageUrl={getPokemonDetailFormImageUrl(form, "sm")}
        name={pokemonName}
        type={typeSlug}
      >
        <PageBand>
          <PokemonDetailTrail
            activePokemon={{ name: data.species.name, slug: data.species.slug }}
            activeVersionGroupSlug={activeVersionGroup.slug}
            gameNames={scope.generationLearnsets.flatMap(
              ({ isFound, versionGroup }) =>
                isFound
                  ? [getVersionGroupShortName(versionGroup.versionGroup.name)]
                  : [],
            )}
            generationGameNames={getPokemonDetailGenerationGameNames(data)}
            generationOptions={generationOptions}
            generationSlug={generation.generation.slug}
          />

          <PokemonDetailHero
            /* A phone's words open from their own row under the band. */
            entries={isPhone ? [] : pokedexEntries}
            key={form?.form.id ?? data.species.id}
            actions={<CodexYourPlaysLink speciesSlug={data.species.slug} />}
            favourite={
              <CodexFavouriteButton
                formId={form?.form.id ?? null}
                name={pokemonName}
                speciesId={data.species.id}
              />
            }
            activeFormSlug={form?.form.slug ?? null}
            eyebrow={getPokemonDetailHeroEyebrow({
              form,
              species: data.species,
            })}
            formOptions={getPokemonDetailFormOptions({
              battleForms: scope.generation.battleForms,
              formClassById: data.formClassById,
              forms: scope.generationForms,
              speciesName: data.species.name,
              speciesSlug: data.species.slug,
            })}
            imageAlt={getPokemonDetailFormImageAlt(form, data.species.name)}
            imageUrl={getPokemonDetailFormImageUrl(form, "art")}
            name={pokemonName}
            sentence={isPhone ? [] : heroSentence}
            shinyImageUrl={getPokemonDetailFormShinyImageUrl(form, "art")}
            typePair={form?.typePair ?? null}
            typeSlug={typeSlug}
          />
        </PageBand>
      </PokemonDetailSectionBar>

      {isPhone ? (
        /*
         * A phone is for looking something up mid game, and an entry holds
         * more than a screen can: its sections are a list of cards, each
         * saying its answer in a line and opening in place. What you need
         * mid game leads (where to find it, how it evolves, what hits it,
         * its abilities and its moves), then the facts you rarely need.
         * Where to find opens the first time, and the entry remembers the
         * rows you keep open from one Pokémon to the next.
         */
        <div className="mt-4 flex flex-col gap-6">
          <DetailSectionRows
            defaultOpen={["where-to-find"]}
            storageKey={OPEN_ROWS_STORAGE_KEY}
            note={laterNote(
              [abilitiesNote, trainingLater, breedingLater].filter(
                (note): note is PokemonDetailMechanicNote => note !== null,
              ),
            )}
          >
            {whereToFind}
            {evolution}
            {typeMatchups}
            {abilitiesNote ? null : abilities}
            {learnset}
            {statsCard}
            {trainingLater ? null : training}
            {breedingLater ? null : breeding}
            {pokedexNumbersCard}
            <PokemonDetailPokedexEntryCard
              entries={pokedexEntries}
              sentence={heroSentence}
            />
          </DetailSectionRows>
          {inYourPlays}
        </div>
      ) : (
        /*
         * Below the band, abilities, training and breeding in one row on wide
         * screens, then stats beside the type chart from `lg`. Each keeps its place in every game, saying
         * quietly what a game doesn't have. Then each section across the page, the learnset last
         * of the reference, and your own Plays at the very end.
         */
        <div className="mt-8 flex flex-col gap-6 sm:mt-10">
          <div
            /* Three equal cards from 1280px; Abilities on its own row before. */
            className="grid gap-6 *:h-full md:grid-cols-2 xl:grid-cols-3"
          >
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              {abilities}
            </div>
            {training}
            {breeding}
          </div>
          <div className="grid items-stretch gap-6 *:h-full lg:grid-cols-2">
            {statsCard}
            {typeMatchups}
          </div>

          {evolution}
          {pokedexNumbersCard}
          {whereToFind}
          {learnset}
          {inYourPlays}
        </div>
      )}
    </div>
  );
};

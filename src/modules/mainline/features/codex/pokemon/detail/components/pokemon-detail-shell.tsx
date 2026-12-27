import { getPokemonDetailAbilitySlots } from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-abilities-model";
import { PokemonDetailAvailabilityCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-card";
import { getPokemonDetailWhereToFindRows } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import { PokemonDetailEvolutionSection } from "@/modules/mainline/features/codex/pokemon/detail/sections/evolution/pokemon-detail-evolution-section";
import { getVersionGroupFamilyIds } from "@/modules/reference/features/games/domain/version-groups";
import { PokemonDetailHero } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero";
import { PokemonDetailPokedexEntryCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-pokedex-entry-card";
import {
  getPokemonDetailHeroEyebrow,
  getPokemonDetailHeroSentence,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero-model";
import { PokemonDetailLearnsetsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/learnsets/pokemon-detail-learnsets-card";
import { PokemonDetailSectionBar } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-section-bar";
import { PokemonDetailTrail } from "@/modules/mainline/features/codex/pokemon/detail/components/pokemon-detail-trail";
import { getPokemonDetailDexNumbers } from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-dex-numbers";
import {
  PokemonDetailDetailsCard,
  type PokemonDetailAbsence,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/details/pokemon-detail-details-card";
import { PokemonDetailStatsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-card";
import { getPokemonDetailStats } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-model";
import { getFormFemaleRatioEighths } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-gender-ratio";
import {
  getPokemonDetailTrainingArrival,
  selectPokemonDetailTrainingRow,
  toPokemonDetailTraining,
  type PokemonDetailTraining,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-training";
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
 * with the learnset (the one section read per game) and your Plays last. Lively comes from
 * the Pokémon's art and type colour only.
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
  const formSlug = form && !form.form.is_default ? form.form.slug : null;
  /* Your Plays with this Pokémon. */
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
  const toAbsence = (
    note: PokemonDetailMechanicNote | null,
  ): PokemonDetailAbsence | null =>
    note ? { href: getGenerationHref(note.arrivesIn), note } : null;
  const gameName = getVersionGroupShortName(activeVersionGroup.name);
  const statsCard = stats.length ? (
    <PokemonDetailStatsCard
      key="stats"
      layout={layout}
      generationName={generation.generation.name}
      gameName={scope.statsDifferByGame ? gameName : undefined}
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
  const details = (
    <PokemonDetailDetailsCard
      key="details"
      layout={layout}
      abilities={abilitySlots}
      abilitiesAbsence={toAbsence(
        getPokemonDetailMechanicNote(
          getGameMechanicAbsence(scope.mechanics, gameMechanics.abilities),
          "abilities",
          gameName,
        ),
      )}
      breeding={{
        eggCycles: data.species.egg_cycles,
        eggGroups: getFormEggGroups(data, scope),
        femaleRatioEighths: getFormFemaleRatioEighths(
          form?.form.gender ?? null,
          data.species.female_ratio_eighths,
        ),
        hasGender: supportsGameMechanic(
          scope.mechanics,
          gameMechanics.pokemonGender,
        ),
      }}
      breedingAbsence={toAbsence(
        getPokemonDetailMechanicNote(
          getGameMechanicAbsence(scope.mechanics, gameMechanics.breeding),
          "breeding",
          gameName,
        ),
      )}
      dexNumbers={getPokemonDetailDexNumbers({
        pokedexEntries: scope.generationPokedexEntries,
        versionGroups: scope.versionGroups.map(
          ({ versionGroup }) => versionGroup,
        ),
      })}
      training={getFormTraining(data, scope)}
      trainingAbsence={toAbsence(getFormTrainingNote(data, scope))}
    />
  );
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
          versionGroupId: versionGroup.versionGroup.id,
        }),
      )}
      initialSlug={activeVersionGroup.slug}
      /* A phone opens on what it learns by level, the question mid game. */
      key={isPhone ? "phone" : "wide"}
      opensOnLevelUp={isPhone}
    />
  );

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
         * its abilities and facts, and its moves), then its stats.
         * Where to find opens the first time, and the entry remembers the
         * rows you keep open from one Pokémon to the next.
         */
        <div className="mt-4 flex flex-col gap-6">
          <DetailSectionRows
            defaultOpen={["where-to-find"]}
            storageKey={OPEN_ROWS_STORAGE_KEY}
          >
            {whereToFind}
            {evolution}
            {typeMatchups}
            {details}
            {learnset}
            {statsCard}
            <PokemonDetailPokedexEntryCard
              entries={pokedexEntries}
              sentence={heroSentence}
            />
          </DetailSectionRows>
          {inYourPlays}
        </div>
      ) : (
        /*
         * What you compare first, stats beside the type chart from `lg`, then
         * one section a row: the facts that fit in a line each, how it
         * evolves, where it is and what it learns. Your own Plays are last,
         * a jump away from the button beside the name.
         */
        <div className="mt-8 flex flex-col gap-6 sm:mt-10">
          <div className="grid items-stretch gap-6 *:h-full lg:grid-cols-2">
            {statsCard}
            {typeMatchups}
          </div>

          {details}
          {evolution}
          {whereToFind}
          {learnset}
          {inYourPlays}
        </div>
      )}
    </div>
  );
};

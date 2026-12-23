import {
  buildPokemonDetailVersionGroupScopes,
  getDefaultForm,
} from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-scope-defaults";
import {
  getFormAvailabilityInVersionGroup,
  getFormEncountersInVersionGroup,
  getRowsForm,
  getScopedAvailability,
  getScopedForms,
  getScopedLearnsets,
  getScopedPokedexEntries,
} from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-scoped-rows";
import { applyBaseStatOverrides } from "@/modules/reference/features/pokemon/data/base-stat-overrides";
import { resolveVersionGroupMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import type {
  PokemonDetailData,
  PokemonGenerationDetail,
  PokemonGenerationFormSummary,
} from "@/modules/reference/types";
import type {
  PokemonDetailGenerationForm,
  PokemonDetailScopeParams,
  PokemonDetailVersionGroupScope,
  ResolvedPokemonDetailScope,
} from "@/modules/mainline/features/codex/pokemon/detail/types";

/*
 * Every form found somewhere in the generation, in the generation's order,
 * each opening in the address's group when it is found there, else in the
 * first group that has it.
 */
const getGenerationForms = (
  generation: PokemonGenerationDetail,
  versionGroups: PokemonDetailVersionGroupScope[],
  current: {
    forms: PokemonGenerationFormSummary[];
    versionGroup: PokemonDetailVersionGroupScope;
  },
): PokemonDetailGenerationForm[] => {
  const formsByGroup = versionGroups.map((scope) => ({
    forms:
      scope === current.versionGroup
        ? current.forms
        : getScopedForms(generation, scope),
    scope,
  }));

  return generation.forms.flatMap((form) => {
    const home =
      formsByGroup.find(({ forms, scope }) => {
        return (
          scope === current.versionGroup &&
          forms.some((candidate) => candidate.form.id === form.form.id)
        );
      }) ??
      formsByGroup.find(({ forms }) => {
        return forms.some((candidate) => candidate.form.id === form.form.id);
      });

    return home
      ? [{ form, versionGroupSlug: home.scope.versionGroup.slug }]
      : [];
  });
};

/* The open form with the stats the open game gives it. */
const withGameBaseStats = (
  form: PokemonGenerationFormSummary | null,
  data: PokemonDetailData,
  { versionGroup }: PokemonDetailVersionGroupScope,
): PokemonGenerationFormSummary | null => {
  if (!form?.attributes) {
    return form;
  }

  const [attributes = form.attributes] = applyBaseStatOverrides(
    [form.attributes],
    data.baseStatOverrides,
    versionGroup.id,
  );

  return { ...form, attributes };
};

const BASE_STAT_KEYS = [
  "base_attack",
  "base_defense",
  "base_hp",
  "base_special_attack",
  "base_special_defense",
  "base_speed",
] as const;

/* Whether any of the generation's games gives the form stats of its own. */
const getStatsDifferByGame = (
  form: PokemonGenerationFormSummary | null,
  data: PokemonDetailData,
  versionGroups: PokemonDetailVersionGroupScope[],
) => {
  const statsByGroup = versionGroups.map((scope) => {
    const attributes = withGameBaseStats(form, data, scope)?.attributes;

    return BASE_STAT_KEYS.map((key) => attributes?.[key]).join();
  });

  return new Set(statsByGroup).size > 1;
};

/*
 * Reads the entry in one base version group (Sword and Shield, its
 * expansions included). Null when the Pokémon doesn't exist yet in that
 * group's generation.
 */
export const resolvePokemonDetailScope = (
  data: PokemonDetailData,
  params: PokemonDetailScopeParams,
): ResolvedPokemonDetailScope | null => {
  for (const generation of data.generationDetails) {
    const versionGroups = buildPokemonDetailVersionGroupScopes(generation);
    const versionGroup = versionGroups.find((scope) => {
      return scope.versionGroup.slug === params.versionGroup;
    });

    if (!versionGroup) {
      continue;
    }

    const scopedForms = getScopedForms(generation, versionGroup);
    // Not found in the group: every stored form, never a battle form.
    const forms = scopedForms.length
      ? scopedForms
      : generation.forms.filter((candidate) => {
          return !generation.battleForms.some((link) => {
            return link.formId === candidate.form.id;
          });
        });
    const generationForm = getDefaultForm(forms, params.form);
    const form = withGameBaseStats(generationForm, data, versionGroup);
    // A battle form's rows are those of the stored form that reaches it.
    const rowsFormIn = (scope: PokemonDetailVersionGroupScope) =>
      getRowsForm(generation, scope, form);
    const rowsForm = rowsFormIn(versionGroup);
    const availability = getScopedAvailability(
      generation,
      versionGroup,
      rowsForm,
    );
    const learnsets = getScopedLearnsets(generation, versionGroup, rowsForm);
    const isFormFoundIn = (scope: PokemonDetailVersionGroupScope) => {
      return (
        scope === versionGroup ||
        getScopedForms(generation, scope).some((candidate) => {
          return !form || candidate.form.id === form.form.id;
        })
      );
    };

    return {
      availability,
      form,
      forms,
      generation,
      generationAvailability: versionGroups.map((scope) => ({
        availability:
          scope === versionGroup
            ? availability
            : getFormAvailabilityInVersionGroup(
                generation,
                scope,
                rowsFormIn(scope),
              ),
        encounters: getFormEncountersInVersionGroup(
          generation,
          scope,
          rowsFormIn(scope),
        ),
        versionGroup: scope,
      })),
      generationForms: getGenerationForms(generation, versionGroups, {
        forms,
        versionGroup,
      }),
      generationLearnsets: versionGroups.map((scope) => ({
        isFound: isFormFoundIn(scope),
        learnsets:
          scope === versionGroup
            ? learnsets
            : getScopedLearnsets(generation, scope, rowsFormIn(scope)),
        versionGroup: scope,
      })),
      /* Another group's Pokédexes count only when the form is found there. */
      generationPokedexEntries: versionGroups.flatMap((scope) => {
        if (!isFormFoundIn(scope)) {
          return [];
        }

        return getScopedPokedexEntries(
          scope,
          rowsFormIn(scope),
          generation,
        ).map((entry) => ({
          ...entry,
          versionGroupSlug: scope.versionGroup.slug,
        }));
      }),
      learnsets,
      statsDifferByGame: getStatsDifferByGame(
        generationForm,
        data,
        versionGroups,
      ),
      mechanics: resolveVersionGroupMechanics({
        gameIds: versionGroup.games.map((game) => game.id),
        generationId: generation.generation.id,
        versionGroupId: versionGroup.versionGroup.id,
      }),
      pokedexEntries: getScopedPokedexEntries(
        versionGroup,
        rowsForm,
        generation,
      ),
      versionGroup,
      versionGroups,
    };
  }

  return null;
};

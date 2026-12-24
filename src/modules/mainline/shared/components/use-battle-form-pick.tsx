"use client";

import { useState, type ReactNode } from "react";

import type { BattleFormPokemon } from "@/modules/mainline/shared/types";
import {
  PokemonFormMenu,
  toPokemonFormOption,
} from "@/modules/reference/features/pokemon/components/pokemon-form-menu";
import {
  battleFormMechanics,
  getBattleFormMechanicNote,
  type MemberBattle,
  type MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";

const baseFormValue = "base";

/* Gigantamax shows but can't be picked without the Gigantamax Factor. */
const isMissingGigantamaxFactor = (form: MemberBattleForm) =>
  form.mechanic === battleFormMechanics.dynamax && form.warning !== null;

/*
 * Which battle form a Pokémon's sheet or panel shows, and the form menu that
 * picks it, the same on your team and on a Plan: "Base", then each battle
 * form by its own name, with its mechanic as the quieter line. It only
 * looks: the Pokémon itself stays as it is. Null menu when it has no battle
 * form here.
 */
export const useBattleFormPick = (
  pokemon: BattleFormPokemon | null,
  battle: MemberBattle | null,
): { battleForm: MemberBattleForm | null; formMenu: ReactNode } => {
  const [picked, setPicked] = useState<{
    formSlug: string;
    key: string;
  } | null>(null);
  const battleForm =
    pokemon && picked?.key === pokemon.key
      ? (battle?.forms.find((form) => form.slug === picked.formSlug) ?? null)
      : null;

  const formMenu =
    pokemon && battle?.forms.length ? (
      <PokemonFormMenu
        ariaLabel="Battle form"
        value={battleForm?.slug ?? baseFormValue}
        onValueChange={(formSlug) => setPicked({ formSlug, key: pokemon.key })}
        options={[
          toPokemonFormOption({
            imageUrl: pokemon.imageUrl,
            label: "Base",
            name: pokemon.name,
            typeSlugs: pokemon.typeSlugs,
            value: baseFormValue,
          }),
          ...battle.forms.map((form) => {
            const noFactor = isMissingGigantamaxFactor(form);

            return {
              ...toPokemonFormOption({
                description: noFactor
                  ? "Needs the Gigantamax Factor"
                  : getBattleFormMechanicNote(form),
                imageUrl: pokemon.getFormImageUrl(form),
                label: form.label,
                name: form.name,
                typeSlugs: [form.primaryType?.slug, form.secondaryType?.slug],
                value: form.slug,
              }),
              disabled: noFactor,
            };
          }),
        ]}
      />
    ) : null;

  return { battleForm, formMenu };
};

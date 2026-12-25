"use client";

import { useState } from "react";

import { BattleFormNote } from "@/modules/mainline/shared/components/battle-form-note";
import { ChallengeRuleOptionsForm } from "@/modules/mainline/shared/components/challenge-rule-options-form";
import { ChallengeRulesField } from "@/modules/mainline/shared/components/challenge-rules-field";
import {
  BundleTip,
  LibraryChoiceField,
} from "@/modules/mainline/shared/components/library-choice-field";
import {
  MoveSlotGrid,
  MoveSlotSelect,
  type MoveSlotOption,
} from "@/modules/mainline/shared/components/move-slot-select";
import {
  PokemonFields,
  type PokemonFieldOffers,
} from "@/modules/mainline/shared/components/pokemon-fields";
import type {
  ChallengeRuleChoice,
  ChallengeRuleConfig,
  PlayRuleSelection,
} from "@/modules/mainline/shared/data/challenge-rule-options";
import type { RulePreset } from "@/modules/mainline/shared/data/rule-presets";
import type { PokemonFieldValues } from "@/modules/mainline/shared/types";
import { toMetPlaceOptions } from "@/modules/mainline/shared/utils/met-place";
import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import {
  battleFormMechanics,
  type MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { ItemIcon } from "@/shared/components/labels/item-icon";

import { Specimen } from "@/features/system/components/gallery/gallery-parts";
import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";
import { everyType } from "./sample-pokemon";

const column = "flex-col flex-nowrap items-stretch";

const toRule = (
  id: string,
  name: string,
  description: string,
  defaults: ChallengeRuleConfig = {},
  optionKeys: ChallengeRuleChoice["optionKeys"] = [],
): ChallengeRuleChoice => ({
  defaults,
  description,
  id,
  isBuiltIn: true,
  name,
  optionKeys,
});

const rules = [
  toRule("faint", "Fainted is gone", "A Pokémon that faints can't come back."),
  toRule(
    "first-catch",
    "First catch per area",
    "Only the first Pokémon you meet in an area can be caught.",
    { shinies_always_catchable: true },
    ["shinies_always_catchable"],
  ),
  toRule("nicknames", "Nickname everyone", "Every Pokémon gets a nickname."),
  toRule(
    "monotype",
    "Monotype",
    "Every Pokémon of the team shares one type.",
    { type_id: null },
    ["type_id"],
  ),
  toRule("no-items", "No items in battle", "Held items are fine."),
];

const presets: RulePreset[] = [
  {
    description: null,
    id: "nuzlocke",
    isBuiltIn: true,
    name: "Nuzlocke",
    ruleIds: ["faint", "first-catch", "nicknames"],
  },
];

const types = everyType.map((type, index) => ({ ...type, id: index + 1 }));

/* Nothing is saved from the gallery. */
const createNothing = async () => ({
  message: "The gallery saves nothing.",
  status: "error" as const,
});

const ChallengeRulesFieldSample = () => {
  const [selections, setSelections] = useState<PlayRuleSelection[]>([
    { config: null, ruleId: "faint" },
    { config: { type_id: 2 }, ruleId: "monotype" },
  ]);
  const [tagIds, setTagIds] = useState(["long"]);
  const [config, setConfig] = useState<ChallengeRuleConfig>({ type_id: 2 });

  return (
    <>
      <Specimen
        label="ChallengeRulesField"
        note="Add rule lists the presets first"
      >
        <ChallengeRulesField
          label="Challenge rules"
          onChange={setSelections}
          onCreate={createNothing}
          presets={presets}
          rules={rules}
          selections={selections}
          showLibraryLink={false}
          types={types}
        />
      </Specimen>
      <Specimen label="LibraryChoiceField" note="The same picker, for tags">
        <LibraryChoiceField
          label="Tags"
          noun="tag"
          addLabel="Add tag"
          choices={[
            { id: "long", name: "Long run" },
            { id: "friends", name: "With friends" },
          ]}
          onChange={setTagIds}
          onCreate={createNothing}
          selectedIds={tagIds}
          showLibraryLink={false}
        />
      </Specimen>
      <Specimen
        label="ChallengeRuleOptionsForm"
        note="What a rule asks, opened from its chip"
        className={column}
      >
        <ChallengeRuleOptionsForm
          config={config}
          onChange={setConfig}
          optionKeys={["type_id", "reuse_scope", "shinies_always_catchable"]}
          types={types}
        />
      </Specimen>
      <Specimen
        label="BundleTip"
        note="A preset's tip in the list"
        ground="ground"
      >
        <BundleTip
          choices={rules.slice(0, 3)}
          keptIds={["faint"]}
          name="Nuzlocke"
        />
      </Specimen>
    </>
  );
};

const levelUp = { label: "Level up", methodOrder: 1 };

const moves: MoveSlotOption[] = [
  {
    accuracy: 100,
    category: "Physical",
    info: "Hits with a spinning beak.",
    label: "Drill Peck",
    learn: { ...levelUp, detail: "Lv. 34", order: 34 },
    power: 80,
    pp: 20,
    typeName: "Flying",
    typeSlug: "flying",
    value: "1",
  },
  {
    category: "Status",
    info: "Raises the user's Defense by two stages.",
    label: "Iron Defense",
    learn: { ...levelUp, detail: "Lv. 1", order: 5 },
    pp: 15,
    typeName: "Steel",
    typeSlug: "steel",
    value: "2",
  },
  {
    accuracy: 90,
    category: "Physical",
    info: "May lower the target's Defense.",
    label: "Steel Wing",
    learn: { ...levelUp, detail: "Lv. 1", order: 3 },
    power: 70,
    pp: 25,
    typeName: "Steel",
    typeSlug: "steel",
    value: "3",
  },
  {
    accuracy: 100,
    category: "Physical",
    info: "The user switches out after it hits.",
    label: "U-turn",
    learn: { detail: "TM 56", label: "TM", methodOrder: 2, order: 56 },
    power: 70,
    pp: 20,
    typeName: "Bug",
    typeSlug: "bug",
    value: "4",
  },
];

const MoveSlotSelectSample = () => {
  const [move, setMove] = useState<string | null>("1");
  const [slots, setSlots] = useState<(string | null)[]>(["1", "2", null, null]);

  return (
    <>
      <Specimen
        label="MoveSlotSelect"
        note="Picked, and still empty"
        className={column}
      >
        <MoveSlotSelect
          slot={1}
          options={moves}
          value={move}
          onValueChange={setMove}
        />
        <MoveSlotSelect
          slot={2}
          options={moves}
          value={null}
          onValueChange={() => undefined}
        />
      </Specimen>
      <Specimen
        label="MoveSlotGrid"
        note="The four of a build"
        className={column}
      >
        <MoveSlotGrid
          options={moves}
          values={slots}
          onValueChange={(index, value) =>
            setSlots((current) =>
              current.map((slot, at) => (at === index ? value : slot)),
            )
          }
        />
      </Specimen>
    </>
  );
};

const pickedValues: PokemonFieldValues = {
  ...emptyPokemonFieldValues,
  abilityId: "pressure",
  level: "50",
  moveIds: ["1", "4", "", ""],
  natureId: "1",
};

const fieldChoices = {
  choices: {
    abilities: [
      {
        info: "Opposing Pokémon use up more PP.",
        label: "Pressure",
        value: "pressure",
      },
      { info: "Prevents flinching.", label: "Unnerve", value: "unnerve" },
    ],
    heldItems: [
      {
        icon: <ItemIcon kind="held" name="Leftovers" />,
        label: "Leftovers",
        value: "leftovers",
      },
    ],
    balls: [
      {
        icon: <ItemIcon kind="ball" name="Ultra Ball" />,
        label: "Ultra Ball",
        value: "ultra-ball",
      },
    ],
    metPlaces: toMetPlaceOptions([
      { found: null, id: 1, name: "Pallet Town" },
      { found: "Tall grass, Lv. 3–5", id: 2, name: "Viridian Forest" },
      { found: null, id: 3, name: "Pewter City" },
    ]),
    moves,
    movesOnDevice: true,
    natures: toNatureOptions([
      {
        decreased: "special_attack",
        id: 1,
        increased: "defense",
        name: "Impish",
      },
    ]),
  },
  status: "ready" as const,
};

/* What a Plan keeps, and what a Play of a first-generation game does. */
const planOffers: PokemonFieldOffers = {
  abilityId: true,
  gender: true,
  heldItemId: true,
  moveIds: true,
  natureId: true,
  notes: true,
};
const firstGamesOffers: PokemonFieldOffers = {
  ballItemId: true,
  isShiny: true,
  level: true,
  metLevel: true,
  metLocation: true,
  moveIds: true,
  nickname: true,
  notes: true,
};

const megaForm: MemberBattleForm = {
  abilityName: "Tough Claws",
  formId: 1,
  label: "Mega X",
  maxMoves: null,
  mechanic: battleFormMechanics.megaEvolution,
  name: "Mega Charizard X",
  primaryType: null,
  secondaryType: null,
  slug: "mega-charizard-x",
  statChanges: [
    { change: 46, key: "attack" },
    { change: 33, key: "defense" },
    { change: 21, key: "specialAttack" },
  ],
  warning: null,
};

const Fields = ({
  emptyLabel,
  id,
  offers,
  start,
}: {
  emptyLabel?: string;
  id: string;
  offers: PokemonFieldOffers;
  start: PokemonFieldValues;
}) => {
  const [values, setValues] = useState(start);

  return (
    <div className="grid gap-6">
      <PokemonFields
        change={(field, value) =>
          setValues((current) => ({ ...current, [field]: value }))
        }
        emptyLabel={emptyLabel}
        id={`gallery-fields-${id}`}
        nicknamePlaceholder="Pokémon"
        offers={offers}
        state={fieldChoices}
        values={values}
      />
    </div>
  );
};

const PokemonFieldsSample = () => (
  <>
    <Specimen
      label="in a Play"
      note="Everything the game records"
      className={column}
    >
      <Fields
        id="play"
        offers={{ ...planOffers, ...firstGamesOffers }}
        start={pickedValues}
      />
    </Specimen>
    <Specimen
      label="on a Plan"
      note="No name, level, ball or place met, and no gap for them"
      className={column}
    >
      <Fields
        emptyLabel="Any"
        id="plan"
        offers={planOffers}
        start={emptyPokemonFieldValues}
      />
    </Specimen>
    <Specimen
      label="in a first-generation game"
      note="No abilities, natures, genders or held items"
      className={column}
    >
      <Fields
        id="first"
        offers={firstGamesOffers}
        start={emptyPokemonFieldValues}
      />
    </Specimen>
  </>
);

const BattleFormNoteSample = () => (
  <>
    <Specimen label="a form it can reach" className={column}>
      <BattleFormNote battleForm={megaForm} showsAbility />
    </Specimen>
    <Specimen
      label="a form it can't reach yet"
      note="Says what it needs"
      className={column}
    >
      <BattleFormNote
        battleForm={{
          ...megaForm,
          warning: "Needs to hold Charizardite X to Mega Evolve.",
        }}
        showsAbility
      />
    </Specimen>
  </>
);

export const mainlineFormSamples: GallerySamples = {
  "challenge-rules-field": {
    phoneHeight: 560,
    Sample: ChallengeRulesFieldSample,
  },
  "move-slot-select": { phoneHeight: 560, Sample: MoveSlotSelectSample },
  "battle-form-note": { phoneHeight: 420, Sample: BattleFormNoteSample },
  "pokemon-fields": { phoneHeight: 720, Sample: PokemonFieldsSample },
};

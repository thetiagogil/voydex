"use client";

import { useState } from "react";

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
  PokemonBuildSection,
  type PokemonBuildValues,
} from "@/modules/mainline/shared/components/pokemon-build-section";
import type {
  ChallengeRuleChoice,
  ChallengeRuleConfig,
  PlayRuleSelection,
} from "@/modules/mainline/shared/data/challenge-rule-options";
import type { RulePreset } from "@/modules/mainline/shared/data/rule-presets";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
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

const emptyBuild: PokemonBuildValues = {
  abilityId: "",
  gender: "any",
  heldItemId: "",
  moveIds: ["", "", "", ""],
  natureId: "",
};

const pickedBuild: PokemonBuildValues = {
  ...emptyBuild,
  abilityId: "pressure",
  moveIds: ["1", "4", "", ""],
  natureId: "1",
};

const buildChoices = {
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

const BuildSection = ({ start }: { start: PokemonBuildValues }) => {
  const [values, setValues] = useState(start);
  const [open, setOpen] = useState(false);

  return (
    <PokemonBuildSection
      choices={buildChoices}
      emptyLabel="Any"
      emptyMoveLabel="Any move"
      gameName="Sword"
      id={`gallery-build-${start.abilityId || "empty"}`}
      offers={{ ability: true, gender: true, heldItem: true, nature: true }}
      onChange={(changes) =>
        setValues((current) => ({ ...current, ...changes }))
      }
      onOpen={() => setOpen(true)}
      onRemove={() => {
        setValues(emptyBuild);
        setOpen(false);
      }}
      open={open}
      values={values}
    />
  );
};

const PokemonBuildSectionSample = () => (
  <>
    <Specimen
      label="with a build"
      note="It stays open once something is picked"
      className={column}
    >
      <BuildSection start={pickedBuild} />
    </Specimen>
    <Specimen
      label="nothing yet"
      note="One row that opens the fields in place"
      className={column}
    >
      <BuildSection start={emptyBuild} />
    </Specimen>
  </>
);

export const mainlineFormSamples: GallerySamples = {
  "challenge-rules-field": {
    phoneHeight: 560,
    Sample: ChallengeRulesFieldSample,
  },
  "move-slot-select": { phoneHeight: 560, Sample: MoveSlotSelectSample },
  "pokemon-build-section": {
    phoneHeight: 720,
    Sample: PokemonBuildSectionSample,
  },
};

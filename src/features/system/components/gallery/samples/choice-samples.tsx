import { useState } from "react";

import { CheckboxCard } from "@/shared/components/choices/checkbox-card";
import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Field, FieldContent, FieldLabel } from "@/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Switch } from "@/shared/components/ui/switch";

import { Checkbox } from "@/shared/components/ui/checkbox";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const viewOptions = [
  { count: 99, label: "Pokémon", value: "pokemon" },
  { count: 5, label: "Favourites", value: "favourites" },
  { count: 38, label: "Games", value: "games" },
] as const;

const filterOptions = [
  { label: "All", value: "all" },
  { label: "In progress", value: "progress" },
  { label: "Completed", value: "completed" },
  {
    disabled: true,
    disabledReason: "Not available yet",
    label: "Shared",
    value: "shared",
  },
] as const;

const displayOptions = [
  {
    icon: <AppIcon icon={appIcons.views.display.list} />,
    label: "List",
    value: "list",
  },
  {
    icon: <AppIcon icon={appIcons.views.display.grid} />,
    label: "Grid",
    value: "grid",
  },
] as const;

const statuses = ["In progress", "Paused", "Completed"];

const SegmentedControlSample = () => {
  const [view, setView] = useState<string>("pokemon");
  const [filter, setFilter] = useState<string>("all");
  const [display, setDisplay] = useState<string>("list");

  return (
    <>
      <Specimen
        label="tabs"
        note="Under a page's title: switches what the whole page shows, as a Play's tabs"
        ground="band"
      >
        <SegmentedControl
          ariaLabel="Library sections"
          variant="tabs"
          value={view}
          onValueChange={setView}
          options={viewOptions}
        />
      </Specimen>
      <Specimen
        label="pills, strong"
        note="Picks a scope: which Pokédex, which journey"
        ground="band"
      >
        <SegmentedControl
          ariaLabel="Collection views"
          selectedTone="strong"
          value={view}
          onValueChange={setView}
          options={viewOptions}
        />
      </Specimen>
      <Specimen
        label="pills, soft"
        note="A filter, with one option switched off"
      >
        <SegmentedControl
          ariaLabel="Play status"
          value={filter}
          onValueChange={setFilter}
          options={filterOptions}
        />
      </Specimen>
      <Specimen label="pills, sm" note="Small pills, such as generations">
        <SegmentedControl
          ariaLabel="Play status, small"
          size="sm"
          value={filter}
          onValueChange={setFilter}
          options={filterOptions}
        />
      </Specimen>
      <Specimen label="segment" note="A switch between modes">
        <SegmentedControl
          ariaLabel="Mode"
          variant="segment"
          value={view}
          onValueChange={setView}
          options={viewOptions}
        />
      </Specimen>
      <Specimen
        label="segment, icon only"
        note="List or Grid on a full toolbar"
      >
        <SegmentedControl
          ariaLabel="Display"
          variant="segment"
          iconOnly
          value={display}
          onValueChange={setDisplay}
          options={displayOptions}
        />
      </Specimen>
      <Specimen label="segment, full width" note="Shares the row equally">
        <SegmentedControl
          ariaLabel="Mode, full width"
          variant="segment"
          fullWidth
          className="w-full"
          value={view}
          onValueChange={setView}
          options={viewOptions}
        />
      </Specimen>
    </>
  );
};

const ChoiceChipSample = () => {
  const [rules, setRules] = useState(["Nuzlocke"]);
  const [boxed, setBoxed] = useState(true);

  const toggleRule = (rule: string) =>
    setRules((current) =>
      current.includes(rule)
        ? current.filter((entry) => entry !== rule)
        : [...current, rule],
    );

  return (
    <>
      <Specimen
        label="ChoiceChip"
        note="Pick several, then press them to see both states"
      >
        {["Nuzlocke", "No items", "Monotype"].map((rule) => (
          <ChoiceChip
            key={rule}
            pressed={rules.includes(rule)}
            onClick={() => toggleRule(rule)}
          >
            {rule}
          </ChoiceChip>
        ))}
        <ChoiceChip variant="add">Add a rule</ChoiceChip>
      </Specimen>
      <Specimen label="ChoiceChip, lg" note="48px, beside a form's fields">
        <ChoiceChip
          size="lg"
          pressed={boxed}
          onClick={() => setBoxed((value) => !value)}
        >
          Only shiny
        </ChoiceChip>
        <ChoiceChip size="lg" disabled>
          Only shiny
        </ChoiceChip>
      </Specimen>
    </>
  );
};

const CheckboxCardSample = () => {
  const [boxed, setBoxed] = useState(true);

  return (
    <Specimen
      label="CheckboxCard"
      note="A choice with its box showing"
      className="flex-col flex-nowrap items-stretch"
    >
      <CheckboxCard
        id="gallery-boxed"
        title="Track the Pokédex"
        description="Count what you've caught in this Play."
        checked={boxed}
        onCheckedChange={(checked) => setBoxed(checked === true)}
      />
      <CheckboxCard
        id="gallery-boxed-compact"
        size="compact"
        title="Compact, one field tall"
        checked={boxed}
        onCheckedChange={(checked) => setBoxed(checked === true)}
      />
    </Specimen>
  );
};

const RadioGroupSample = () => {
  const [status, setStatus] = useState(statuses[0]);

  return (
    <Specimen
      label="RadioGroup"
      note="One of a few, in a dialog"
      className="flex-col flex-nowrap items-stretch"
    >
      <RadioGroup
        aria-label="Status"
        value={status}
        onValueChange={(value) => setStatus(String(value))}
      >
        {statuses.map((name) => (
          <FieldLabel key={name} className="cursor-pointer">
            <Field orientation="horizontal" className="min-h-12 gap-3">
              <RadioGroupItem value={name} />
              <FieldContent>
                <span className="copy-strong">{name}</span>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </Specimen>
  );
};

const SwitchSample = () => {
  const [isOn, setIsOn] = useState(true);

  return (
    <Specimen label="Switch" note="On or off, straight away">
      <Switch aria-label="Motion" checked={isOn} onCheckedChange={setIsOn} />
      <Switch
        aria-label="Motion, small"
        size="sm"
        checked={isOn}
        onCheckedChange={setIsOn}
      />
      <Switch aria-label="Motion, switched off" disabled />
    </Specimen>
  );
};

const CheckboxSample = () => (
  <Specimen label="Checkbox" note="Off, on and switched off">
    <Checkbox aria-label="Off" />
    <Checkbox defaultChecked aria-label="On" />
    <Checkbox disabled aria-label="Switched off" />
  </Specimen>
);

export const choiceSamples: GallerySamples = {
  "segmented-control": { Sample: SegmentedControlSample },
  "choice-chip": { Sample: ChoiceChipSample },
  "checkbox-card": { Sample: CheckboxCardSample },
  "radio-group": { Sample: RadioGroupSample },
  switch: { Sample: SwitchSample },

  checkbox: { Sample: CheckboxSample },
};

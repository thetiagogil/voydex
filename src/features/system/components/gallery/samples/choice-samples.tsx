import { useState } from "react";

import { CheckboxCard } from "@/shared/components/choices/checkbox-card";
import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import { RadioCard } from "@/shared/components/choices/radio-card";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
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

const RadioCardSample = () => {
  const [status, setStatus] = useState(statuses[0]);
  const [leader, setLeader] = useState("adaman");
  const [way, setWay] = useState("replace");

  return (
    <>
      <Specimen
        label="RadioCard"
        note="One of a few, in a dialog"
        className="flex-col flex-nowrap items-stretch"
      >
        <RadioGroup
          aria-label="Status"
          value={status}
          onValueChange={(value) => setStatus(String(value))}
        >
          {statuses.map((name) => (
            <RadioCard key={name} value={name} title={name} />
          ))}
        </RadioGroup>
      </Specimen>
      <Specimen
        label="description"
        note="Each choice says what it does"
        className="flex-col flex-nowrap items-stretch"
      >
        <RadioGroup
          aria-label="How the file comes in"
          value={way}
          onValueChange={(value) => setWay(String(value))}
        >
          <RadioCard
            value="replace"
            title="Replace everything"
            description="Everything on this device gives way to the file."
          />
          <RadioCard
            value="add"
            title="Add its Plays and Plans"
            description="Copies of the file's Plays and Plans join yours."
          />
        </RadioGroup>
      </Specimen>
      <Specimen
        label="lg, and picture"
        note="Side by side, as a Story choice"
        className="flex-col flex-nowrap items-stretch"
      >
        <RadioGroup
          aria-label="Clan leader"
          className="grid-cols-2"
          value={leader}
          onValueChange={(value) => setLeader(String(value))}
        >
          <RadioCard size="lg" value="adaman" title="Adaman" />
          <RadioCard size="lg" value="irida" title="Irida" />
          <RadioCard
            value="helix"
            title="Helix Fossil"
            picture={<AppIcon icon={appIcons.product.shiny} size="lg" />}
          />
          <RadioCard
            value="dome"
            title="Dome Fossil"
            picture={<AppIcon icon={appIcons.product.shiny} size="lg" />}
          />
        </RadioGroup>
      </Specimen>
    </>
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

const RadioSample = () => (
  <Specimen label="RadioGroupItem">
    <RadioGroup
      aria-label="The radio's dot"
      className="grid-flow-col"
      defaultValue="picked"
    >
      <RadioGroupItem aria-label="Picked" value="picked" />
      <RadioGroupItem aria-label="Not picked" value="other" />
    </RadioGroup>
  </Specimen>
);

export const choiceSamples: GallerySamples = {
  "segmented-control": { Sample: SegmentedControlSample },
  "choice-chip": { Sample: ChoiceChipSample },
  "checkbox-card": { Sample: CheckboxCardSample },
  "radio-card": { Sample: RadioCardSample },
  switch: { Sample: SwitchSample },

  checkbox: { Sample: CheckboxSample },
  radio: { Sample: RadioSample },
};

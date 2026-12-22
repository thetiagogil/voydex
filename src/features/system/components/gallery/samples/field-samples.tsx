import { useState } from "react";

import { PasswordInput } from "@/shared/components/fields/password-input";
import { SearchControl } from "@/shared/components/fields/search-control";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/fields/select-control";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";

import { DatePicker } from "@/shared/components/fields/date-picker";
import { EditedMark } from "@/shared/components/fields/edited-mark";
import { FieldGrid } from "@/shared/components/fields/field-grid";
import { HoverInfo } from "@/shared/components/fields/hover-info";
import { NumberStepper } from "@/shared/components/fields/number-stepper";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/shared/components/ui/combobox";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  selectTriggerVariants,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/utils/cn";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const sortOptions: SelectControlOption[] = [
  { label: "Recently played", value: "recent" },
  { label: "Name", value: "name" },
  { label: "Most progress", value: "progress" },
];

const generationOptions: SelectControlOption[] = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Unova",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
].map((region, index) => ({
  description: region,
  label: `Generation ${index + 1}`,
  value: String(index + 1),
}));

const natureOptions: SelectControlOption[] = [
  "Adamant",
  "Bold",
  "Brave",
  "Calm",
  "Careful",
  "Gentle",
  "Hasty",
  "Impish",
  "Jolly",
  "Modest",
  "Naive",
  "Timid",
].map((nature) => ({ label: nature, value: nature.toLowerCase() }));

const FieldSample = () => (
  <>
    <Specimen
      label="Field + Input"
      className="flex-col flex-nowrap items-stretch"
    >
      <Field>
        <FieldLabel htmlFor="gallery-name">Play name</FieldLabel>
        <Input id="gallery-name" placeholder="Sword – Late Journey" />
        <FieldDescription>You can change it later.</FieldDescription>
      </Field>
    </Specimen>
    <Specimen
      label="With an error"
      className="flex-col flex-nowrap items-stretch"
    >
      <Field data-invalid>
        <FieldLabel htmlFor="gallery-email">Email</FieldLabel>
        <Input
          id="gallery-email"
          type="email"
          defaultValue="trainer@"
          aria-invalid
        />
        <FieldError>Enter a full email address.</FieldError>
      </Field>
    </Specimen>
  </>
);

const InputSample = () => (
  <Specimen
    label="Input"
    note="Filled, and switched off"
    className="flex-col flex-nowrap items-stretch"
  >
    <Input aria-label="Play name" defaultValue="Sword – Late Journey" />
    <Field>
      <FieldLabel htmlFor="gallery-off">Switched off</FieldLabel>
      <Input id="gallery-off" defaultValue="Can't be changed" disabled />
    </Field>
  </Specimen>
);

const PasswordInputSample = () => (
  <Specimen
    label="PasswordInput"
    note="Show reads it back"
    className="flex-col flex-nowrap items-stretch"
  >
    <Field>
      <FieldLabel htmlFor="gallery-password">Password</FieldLabel>
      <PasswordInput id="gallery-password" defaultValue="pikachu25" />
    </Field>
  </Specimen>
);

const TextareaSample = () => (
  <Specimen label="Textarea" className="flex-col flex-nowrap items-stretch">
    <Field>
      <FieldLabel htmlFor="gallery-note">Note</FieldLabel>
      <Textarea id="gallery-note" placeholder="What happened in this moment?" />
    </Field>
  </Specimen>
);

const SearchControlSample = () => {
  const [query, setQuery] = useState("");

  return (
    <Specimen
      label="SearchControl"
      className="flex-col flex-nowrap items-stretch"
    >
      <SearchControl
        ariaLabel="Search Plays"
        placeholder="Search Plays"
        value={query}
        onValueChange={setQuery}
      />
    </Specimen>
  );
};

const SelectControlSample = () => {
  const [sort, setSort] = useState("recent");
  const [generation, setGeneration] = useState("");
  const [nature, setNature] = useState("");

  return (
    <>
      <Specimen label="SelectControl with a prefix" note="A sort, on a toolbar">
        <SelectControl
          ariaLabel="Sort Plays"
          prefix="Sort"
          placeholder="Sort"
          options={sortOptions}
          value={sort}
          resetValue="recent"
          onValueChange={setSort}
        />
      </Specimen>
      <Specimen label="With a second line" note="A filter with nothing picked">
        <SelectControl
          ariaLabel="Filter by generation"
          placeholder="Generation"
          options={generationOptions}
          value={generation}
          onValueChange={setGeneration}
        />
      </Specimen>
      <Specimen
        label="A long list"
        note="More than ten options open with a search"
      >
        <SelectControl
          ariaLabel="Nature"
          placeholder="Nature"
          options={natureOptions}
          value={nature}
          onValueChange={setNature}
        />
      </Specimen>
    </>
  );
};

const column = "flex-col flex-nowrap items-stretch";

const NameAndLevel = () => (
  <>
    <Field>
      <FieldLabel htmlFor="gallery-grid-name">Nickname</FieldLabel>
      <Input id="gallery-grid-name" defaultValue="Raven" />
    </Field>
    <Field>
      <FieldLabel htmlFor="gallery-grid-level">Level</FieldLabel>
      <Input id="gallery-grid-level" defaultValue="62" />
    </Field>
  </>
);

const FieldGridCover = () => (
  <Specimen label="Cover" className={column}>
    <FieldGrid>
      <NameAndLevel />
    </FieldGrid>
  </Specimen>
);

const FieldGridSample = () => {
  const [gender, setGender] = useState("any");

  return (
    <Specimen
      label="FieldGrid"
      note="Two columns, one on a phone"
      className={column}
    >
      <FieldGrid>
        <NameAndLevel />
        <Field>
          <FieldLabel>Gender</FieldLabel>
          <SegmentedControl
            ariaLabel="Gender"
            variant="segment"
            fullWidth
            value={gender}
            onValueChange={setGender}
            options={[
              { label: "Any", value: "any" },
              { label: "Male", value: "male" },
              { label: "Female", value: "female" },
            ]}
          />
        </Field>
      </FieldGrid>
    </Specimen>
  );
};

const LabelSample = () => (
  <Specimen label="Label" note="For a control outside a Field">
    <Label htmlFor="gallery-label">Play name</Label>
    <Input id="gallery-label" defaultValue="Late Journey" className="w-48" />
  </Specimen>
);

const InputGroupSample = () => (
  <>
    <Specimen
      label="default"
      note="48px, with an icon and a button inside"
      className={column}
    >
      <InputGroup>
        <InputGroupAddon>
          <AppIcon icon={appIcons.actions.search} />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search" defaultValue="Corviknight" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Clear">
            <AppIcon icon={appIcons.actions.clear} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Specimen>
    <Specimen label="sm, with a unit" note="A filter bar's, 36px">
      <InputGroup size="sm" className="w-32">
        <InputGroupInput aria-label="Playtime" defaultValue="46" />
        <InputGroupAddon align="inline-end">hours</InputGroupAddon>
      </InputGroup>
    </Specimen>
  </>
);

const SelectSample = () => (
  <Specimen label="Select" note="Reach for SelectControl first">
    <Select defaultValue="Galar" items={regionNames}>
      <SelectTrigger aria-label="Region" className="w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {regionNames.map(({ label, value }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </Specimen>
);

const regionNames = ["Johto", "Sinnoh", "Galar"].map((name) => ({
  label: name,
  value: name,
}));

const ComboboxSample = () => {
  const [region, setRegion] = useState<string | null>("Galar");

  return (
    <Specimen label="Combobox" note="Open it: the list has its own search">
      <Combobox
        items={regionNames.map(({ value }) => value)}
        value={region}
        onValueChange={setRegion}
        autoHighlight
      >
        <ComboboxTrigger
          aria-label="Region"
          data-size="default"
          className={cn(selectTriggerVariants(), "w-56")}
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput placeholder="Search regions" showTrigger={false} />
          <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
          <ComboboxList>
            {(name: string) => (
              <ComboboxItem key={name} value={name}>
                {name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Specimen>
  );
};

const HoverInfoSample = () => {
  const [ability, setAbility] = useState("pressure");

  return (
    <Specimen
      label="HoverInfo"
      note="Hover the field: what the picked value does"
    >
      <HoverInfo
        card={
          <TipNamed name="Pressure">Opposing Pokémon use up more PP.</TipNamed>
        }
      >
        <SelectControl
          ariaLabel="Ability"
          placeholder="Ability"
          className="w-56"
          value={ability}
          onValueChange={setAbility}
          options={[{ label: "Pressure", value: "pressure" }]}
        />
      </HoverInfo>
    </Specimen>
  );
};

const DatePickerSample = () => {
  const [day, setDay] = useState("2026-03-14");
  const [empty, setEmpty] = useState("");

  return (
    <>
      <Specimen label="a day picked" note="When a Play started">
        <DatePicker
          className="w-56"
          label="Started on"
          value={day}
          onValueChange={setDay}
        />
      </Specimen>
      <Specimen label="empty" note="It says so until a day is picked">
        <DatePicker
          className="w-56"
          label="Finished on"
          value={empty}
          onValueChange={setEmpty}
        />
      </Specimen>
    </>
  );
};

const NumberStepperSample = () => {
  const [level, setLevel] = useState("62");

  return (
    <Specimen label="NumberStepper" note="A level, by one or typed">
      <NumberStepper
        id="gallery-stepper"
        label="Level"
        decreaseLabel="One level less"
        increaseLabel="One level more"
        min={1}
        max={100}
        value={level}
        onStep={(value) => setLevel(String(value))}
        onValueChange={setLevel}
      />
    </Specimen>
  );
};

const EditedMarkSample = () => (
  <Specimen label="EditedMark" note="A label once its field has changed">
    <Field>
      <FieldLabel htmlFor="gallery-edited">
        <EditedMark edited>Play name</EditedMark>
      </FieldLabel>
      <Input id="gallery-edited" defaultValue="Late Journey" />
    </Field>
  </Specimen>
);

export const fieldSamples: GallerySamples = {
  field: { Sample: FieldSample },
  input: { Sample: InputSample },
  "password-input": { Sample: PasswordInputSample },
  textarea: { Sample: TextareaSample },
  "search-control": { Sample: SearchControlSample },
  "select-control": { phoneHeight: 560, Sample: SelectControlSample },

  combobox: { phoneHeight: 480, Sample: ComboboxSample },
  "date-picker": { phoneHeight: 560, Sample: DatePickerSample },
  "edited-mark": { Sample: EditedMarkSample },
  "field-grid": { Cover: FieldGridCover, Sample: FieldGridSample },
  "hover-info": { Sample: HoverInfoSample },
  "input-group": { Sample: InputGroupSample },
  label: { Sample: LabelSample },
  "number-stepper": { Sample: NumberStepperSample },
  select: { phoneHeight: 480, Sample: SelectSample },
};

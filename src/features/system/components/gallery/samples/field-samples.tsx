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

export const fieldSamples: GallerySamples = {
  field: { Sample: FieldSample },
  input: { Sample: InputSample },
  "password-input": { Sample: PasswordInputSample },
  textarea: { Sample: TextareaSample },
  "search-control": { Sample: SearchControlSample },
  "select-control": { phoneHeight: 560, Sample: SelectControlSample },
};

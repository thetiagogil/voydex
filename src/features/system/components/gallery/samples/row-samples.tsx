import { useState } from "react";

import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SearchControl } from "@/shared/components/fields/search-control";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/fields/select-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { SettingsRow } from "@/shared/components/rows/settings-row";
import { SettingsSwitchRow } from "@/shared/components/rows/settings-switch-row";
import { Toolbar, ToolbarGroup } from "@/shared/components/rows/toolbar";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";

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

const SettingsRowSample = () => (
  <Specimen label="SettingsRow" ground="ground" className="items-stretch">
    <Card className="w-full">
      <CardContent className="divide-line divide-y">
        <SettingsRow title="Status" description="Where this Play stands.">
          <StatusBadge tone="warn">Paused</StatusBadge>
        </SettingsRow>
        <SettingsRow
          title="Delete this Play"
          description="This can't be undone."
        >
          <Button variant="destructive">Delete</Button>
        </SettingsRow>
      </CardContent>
    </Card>
  </Specimen>
);

const SettingsSwitchRowSample = () => {
  const [motion, setMotion] = useState(true);

  return (
    <Specimen
      label="SettingsSwitchRow"
      ground="ground"
      className="items-stretch"
    >
      <Card className="w-full">
        <CardContent>
          <SettingsSwitchRow
            title="Motion"
            description="Small movements as things open and settle."
            checked={motion}
            onCheckedChange={setMotion}
          />
        </CardContent>
      </Card>
    </Specimen>
  );
};

const ToolbarSample = () => {
  const [sort, setSort] = useState("recent");
  const [generation, setGeneration] = useState("");
  const [query, setQuery] = useState("");
  const [display, setDisplay] = useState<string>("list");
  const [onlyShiny, setOnlyShiny] = useState(false);

  return (
    <Specimen
      label="Toolbar"
      note="Search, a filter, a sort and a display switch"
      ground="band"
      className="items-stretch"
    >
      <Toolbar
        className="w-full"
        search={
          <SearchControl
            ariaLabel="Search Plays"
            placeholder="Search Plays"
            value={query}
            onValueChange={setQuery}
          />
        }
        trailing={
          <>
            <ToolbarGroup>
              <ChoiceChip
                pressed={onlyShiny}
                onClick={() => setOnlyShiny((value) => !value)}
              >
                Only shiny
              </ChoiceChip>
              <SelectControl
                ariaLabel="Filter by generation"
                placeholder="Generation"
                options={generationOptions}
                value={generation}
                onValueChange={setGeneration}
              />
            </ToolbarGroup>
            <SelectControl
              ariaLabel="Sort Plays"
              prefix="Sort"
              placeholder="Sort"
              options={sortOptions}
              value={sort}
              resetValue="recent"
              onValueChange={setSort}
            />
            <SegmentedControl
              ariaLabel="Display"
              variant="segment"
              iconOnly
              value={display}
              onValueChange={setDisplay}
              options={displayOptions}
            />
          </>
        }
      />
    </Specimen>
  );
};

export const rowSamples: GallerySamples = {
  "settings-row": { Sample: SettingsRowSample },
  "settings-switch-row": { Sample: SettingsSwitchRowSample },
  toolbar: { phoneHeight: 640, Sample: ToolbarSample },
};

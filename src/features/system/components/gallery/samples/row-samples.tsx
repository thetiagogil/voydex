import { useCallback, useState } from "react";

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

import { FieldGrid } from "@/shared/components/fields/field-grid";
import { PageHeader } from "@/shared/components/page/page-header";
import { FilterBarControls } from "@/shared/components/rows/filter-bar-controls";
import { FilterResultsLine } from "@/shared/components/rows/filter-results-line";
import { FilterToolbar } from "@/shared/components/rows/filter-toolbar";
import { ListBand } from "@/shared/components/rows/list-filters";
import { LoadMoreTrigger } from "@/shared/components/rows/load-more-trigger";
import {
  PageRow,
  PageRowButton,
  PageRows,
} from "@/shared/components/rows/page-rows";
import { RangeHeading } from "@/shared/components/rows/range-heading";
import { SettingsChoiceSection } from "@/shared/components/rows/settings-choice-section";
import { UnsavedChangesFooter } from "@/shared/components/rows/unsaved-changes-footer";
import { Input } from "@/shared/components/ui/input";
import { toPieceHref } from "../gallery-address";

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

const column = "flex-col flex-nowrap items-stretch";

const SettingsChoiceSectionSample = () => (
  <Specimen
    label="SettingsChoiceSection"
    note="Pick another one: Save and Cancel join the card"
    ground="ground"
    className={column}
  >
    <SettingsChoiceSection
      id="gallery-settings-choice"
      title="Status"
      aside="Where this Play stands"
      initialValue="playing"
      isEqual={(left, right) => left === right}
      onSave={async () => ({
        message: "The gallery saves nothing.",
        status: "error",
      })}
      renderField={({ disabled, onChange, value }) => (
        <div className="flex flex-wrap gap-2">
          {["playing", "paused", "completed"].map((status) => (
            <ChoiceChip
              key={status}
              disabled={disabled}
              pressed={value === status}
              onClick={() => onChange(status)}
            >
              <span className="first-letter:uppercase">{status}</span>
            </ChoiceChip>
          ))}
        </div>
      )}
    />
  </Specimen>
);

const UnsavedChangesFooterSample = () => (
  <Specimen
    label="UnsavedChangesFooter"
    note="Along a card's foot, only while there are changes"
    ground="ground"
    className={column}
  >
    <Card>
      <CardContent>
        <Input aria-label="Play name" defaultValue="Late Journey" />
        <UnsavedChangesFooter
          onCancel={() => undefined}
          onSave={() => undefined}
        />
      </CardContent>
    </Card>
  </Specimen>
);

const PageRowsSample = () => (
  <Specimen
    label="PageRows"
    note="You on a phone: a row opens a page, or a sheet"
    ground="ground"
    className={column}
  >
    <PageRows label="Your pages">
      <PageRow
        href={toPieceHref("page-rows")}
        icon={appIcons.views.mainline.collection}
        title="Collection"
        description="99 Pokémon, 38 games"
      />
      <PageRow
        href={toPieceHref("page-rows")}
        icon={appIcons.actions.settings}
        title="Settings"
        description="Your account and your data"
      />
      <PageRowButton
        icon={appIcons.status.ready}
        title="Offline data"
        description="Everything is on this device"
      />
    </PageRows>
  </Specimen>
);

/* A list's search, one filter and its order, as a page hands them over. */
const useListControls = () => {
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState("");
  const [sort, setSort] = useState("recent");

  return {
    activeCount: generation ? 1 : 0,
    controls: () => (
      <SelectControl
        ariaLabel="Sort Plays"
        prefix="Sort"
        placeholder="Sort"
        options={sortOptions}
        value={sort}
        resetValue="recent"
        onValueChange={setSort}
      />
    ),
    filters: () => (
      <SelectControl
        ariaLabel="Filter by generation"
        placeholder="Generation"
        options={generationOptions}
        value={generation}
        onValueChange={setGeneration}
      />
    ),
    hasActiveFilters: Boolean(query || generation),
    reset: () => {
      setQuery("");
      setGeneration("");
      setSort("recent");
    },
    search: (
      <SearchControl
        ariaLabel="Search Plays"
        placeholder="Search Plays"
        value={query}
        onValueChange={setQuery}
      />
    ),
  };
};

const FilterToolbarCover = () => {
  const { search } = useListControls();

  return (
    <Specimen label="Cover" ground="band" className={column}>
      <Toolbar
        oneLine
        search={
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">{search}</div>
            <Button variant="secondary">
              <AppIcon icon={appIcons.actions.filter} inline="start" />
              Filters
            </Button>
          </div>
        }
      />
    </Specimen>
  );
};

const FilterToolbarSample = () => {
  const { activeCount, controls, filters, search } = useListControls();

  return (
    <Specimen
      label="FilterToolbar"
      note="One line on a computer, a Filters sheet on a phone"
      ground="band"
      className={column}
    >
      <FilterToolbar
        ariaLabel="Search and filter Plays"
        activeCount={activeCount}
        controls={controls}
        filters={filters}
        search={search}
      />
    </Specimen>
  );
};

const FilterBarControlsSample = () => {
  const { controls, search } = useListControls();

  return (
    <Specimen
      label="FilterBarControls"
      note="The same field and select, in a form and in a bar"
      className={column}
    >
      <FieldGrid>
        {search}
        {controls()}
      </FieldGrid>
      <FilterBarControls>
        <FieldGrid>
          {search}
          {controls()}
        </FieldGrid>
      </FilterBarControls>
    </Specimen>
  );
};

const ListFiltersCover = () => {
  const { search } = useListControls();

  return (
    <Specimen label="Cover" ground="band" className={column}>
      <PageHeader
        headingLevel="h2"
        title="Plays"
        action={<Button>New Play</Button>}
      />
      {search}
    </Specimen>
  );
};

const ListFiltersSample = () => {
  const { activeCount, controls, filters, hasActiveFilters, reset, search } =
    useListControls();

  return (
    <Specimen label="ListBand">
      {/* A list page's column steps 16px between its parts. */}
      <div className="page-column flex flex-col gap-4">
        <ListBand
          hasActiveFilters
          label="Search and filter Plays"
          head={
            <PageHeader
              title="Plays"
              description="Every playthrough you keep here."
              action={<Button>New Play</Button>}
            />
          }
          results={{
            hasActiveFilters,
            noun: "Plays",
            nounOne: "Play",
            onReset: reset,
            shownCount: 3,
            totalCount: 9,
          }}
          toolbar={(phone) => (
            <FilterToolbar
              ariaLabel="Search and filter Plays"
              bare={phone}
              className={phone ? undefined : "mt-5"}
              activeCount={activeCount}
              controls={controls}
              filters={filters}
              search={search}
            />
          )}
        />
        <div className="grid gap-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} size="sm" className="h-24" />
          ))}
        </div>
      </div>
    </Specimen>
  );
};

const FilterResultsLineSample = () => (
  <>
    <Specimen label="filtered" note="With Reset" className={column}>
      <FilterResultsLine
        hasActiveFilters
        noun="Plays"
        shownCount={3}
        totalCount={9}
        onReset={() => undefined}
      />
    </Specimen>
    <Specimen
      label="only reordered"
      note="All of them, still a Reset"
      className={column}
    >
      <FilterResultsLine
        isReordered
        hasActiveFilters={false}
        noun="Plays"
        shownCount={9}
        totalCount={9}
        onReset={() => undefined}
      />
    </Specimen>
  </>
);

/* A handful at a time, up to a few batches, so its page stays short. */
const LoadMoreTriggerSample = () => {
  const [count, setCount] = useState(4);
  const loadMore = useCallback(
    () => setCount((current) => Math.min(12, current + 4)),
    [],
  );

  return (
    <Specimen
      label="LoadMoreTrigger"
      note="Unseen: the next ones come before you reach the end"
      className={column}
    >
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="tile copy-strong text-center">
            {index + 1}
          </span>
        ))}
      </div>
      {count < 12 ? (
        <LoadMoreTrigger label="Show more" onLoadMore={loadMore} />
      ) : null}
    </Specimen>
  );
};

const RangeHeadingSample = () => (
  <>
    <Specimen
      label="md"
      note="A Pokédex's range"
      ground="ground"
      className={column}
    >
      <RangeHeading
        title="#001 to #050"
        count="24 of 50 caught"
        actions={<Button variant="secondary">Mark all</Button>}
      />
    </Specimen>
    <Specimen
      label="sm"
      note="One tight line on a phone"
      ground="ground"
      className={column}
    >
      <RangeHeading size="sm" title="#001 to #050" count="24 of 50" />
    </Specimen>
    <Specimen
      label="countBelow"
      note="A phone's collectible area"
      ground="ground"
      className={column}
    >
      <RangeHeading
        size="sm"
        countBelow
        title="After the west chamber"
        count="3 of 8 found"
      />
    </Specimen>
  </>
);

export const rowSamples: GallerySamples = {
  "settings-row": { Sample: SettingsRowSample },
  "settings-switch-row": { Sample: SettingsSwitchRowSample },
  toolbar: { phoneHeight: 640, Sample: ToolbarSample },

  "filter-bar-controls": { Sample: FilterBarControlsSample },
  "filter-results-line": { Sample: FilterResultsLineSample },
  "filter-toolbar": {
    Cover: FilterToolbarCover,
    phoneHeight: 560,
    Sample: FilterToolbarSample,
  },
  "list-filters": {
    Cover: ListFiltersCover,
    framed: "every-screen",
    phoneHeight: 560,
    Sample: ListFiltersSample,
  },
  "load-more-trigger": { Sample: LoadMoreTriggerSample },
  "page-rows": { Sample: PageRowsSample },
  "range-heading": { Sample: RangeHeadingSample },
  "settings-choice-section": { Sample: SettingsChoiceSectionSample },
  "unsaved-changes-footer": { Sample: UnsavedChangesFooterSample },
};

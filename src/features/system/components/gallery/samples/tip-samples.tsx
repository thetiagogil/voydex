import { useState } from "react";

import { ItemIcon } from "@/shared/components/labels/item-icon";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { MoreTip } from "@/shared/components/tips/more-tip";
import {
  TipBody,
  TipCard,
  TipChip,
  TipFigures,
  TipHead,
  TipNamed,
  TipRating,
  TipRow,
  TipRows,
  TipText,
} from "@/shared/components/tips/tip-parts";
import { Button } from "@/shared/components/ui/button";

import { SelectControl } from "@/shared/components/fields/select-control";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const IconTipSample = () => (
  <Specimen
    label="IconTip"
    note="A bare name is a tag. Hover or focus the button"
  >
    <IconTip
      label="Pick a random team"
      trigger={
        <Button variant="secondary" size="icon" aria-label="Random team">
          <AppIcon icon={appIcons.actions.random} />
        </Button>
      }
    />
    <IconTip
      keys={["⌘", "K"]}
      label="Search and filter"
      trigger={
        <Button
          variant="secondary"
          size="icon"
          aria-label="Search and filter, with its quick key"
        >
          <AppIcon icon={appIcons.actions.search} />
        </Button>
      }
    />
  </Specimen>
);

const MoveTip = () => (
  <TipCard tint="var(--type-fire)" width="sm">
    <TipHead
      name="Flamethrower"
      sub={<FactRow facts={["Fire", "Special"]} />}
      trailing={<TipChip>TM 35</TipChip>}
    />
    <TipBody>
      <TipFigures
        figures={[
          { label: "Power", value: 90 },
          { label: "Accuracy", value: 100 },
          { label: "PP", value: 15 },
        ]}
      />
      <TipText>May burn the target.</TipText>
    </TipBody>
  </TipCard>
);

const TipCardCover = () => (
  <Specimen label="Cover">
    <MoveTip />
  </Specimen>
);

const TipCardSample = () => (
  <Specimen
    label="TipCard"
    note="Anything with more to say: pale blue, a type's colour, a verdict"
  >
    <TipNamed name="Plans are shared" width="sm">
      A Plan is edited only in the Team Planner.
    </TipNamed>
    <MoveTip />
    <TipCard tone="danger" width="sm">
      <TipHead
        name="Knockout power"
        sub="Your team struggles against many types."
        trailing={<TipChip tone="danger">Weak</TipChip>}
      />
      <TipBody>
        <TipRows>
          <TipRow
            chip="Lv. 48"
            detail="5 levels below your top"
            name="Comet"
            tone="warn"
          />
        </TipRows>
        <TipRating
          current="Weak"
          scale={[
            { chip: "struggles", label: "Weak", tone: "danger" },
            { chip: "with effort", label: "Moderate", tone: "warn" },
            { chip: "easily", label: "Strong", tone: "ok" },
          ]}
        />
      </TipBody>
    </TipCard>
  </Specimen>
);

const MoreTipSample = () => (
  <Specimen
    label="MoreTip"
    note="Where a longer line would move what sits beside it, the count opens a tip. A tip never cuts its own list"
  >
    <p className="copy-note text-ink-2">
      <MoreTip
        count={2}
        content={
          <TipCard width="sm">
            <TipHead name="Normal damage" sub="These hit it for 1×" />
            <TipBody>
              <TipRows>
                <TipRow name="Normal" />
                <TipRow name="Ghost" />
              </TipRows>
            </TipBody>
          </TipCard>
        }
      >
        2 other types
      </MoreTip>
    </p>
  </Specimen>
);

const TooltipSample = () => (
  <Specimen label="Tooltip" note="Hover or focus it: a whole card opens">
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>
        Flamethrower
      </TooltipTrigger>
      <TooltipContent variant="card">
        <MoveTip />
      </TooltipContent>
    </Tooltip>
  </Specimen>
);

const ExplanatoryTipSample = () => (
  <>
    <Specimen label="words" note="The name itself opens its tip, dotted under">
      <ExplanatoryTip content="Opposing Pokémon use up more PP.">
        Pressure
      </ExplanatoryTip>
    </Specimen>
    <Specimen
      label="raised"
      ground="ground"
      note="A mark on a card: something to know, or to look at"
    >
      <ExplanatoryTip
        content="It needs Surf."
        triggerLabel="What it needs"
        triggerVariant="raised"
      />
      <ExplanatoryTip
        content="This slot has no Pokémon yet."
        triggerLabel="Something to look at"
        triggerTone="warn"
        triggerVariant="raised"
      />
      <ExplanatoryTip
        content="This Pokémon isn't in Sword."
        triggerLabel="Something wrong"
        triggerTone="danger"
        triggerVariant="raised"
      />
    </Specimen>
    <Specimen
      label="mark"
      note="A small picture that stands for the words: a ball"
    >
      <ExplanatoryTip
        content="Met: Route 1 at Lv. 5"
        triggerLabel="Poké Ball"
        triggerVariant="mark"
      >
        <ItemIcon kind="ball" name="Poké Ball" />
      </ExplanatoryTip>
    </Specimen>
  </>
);

const abilityOptions = [
  {
    info: "Opposing Pokémon use up more PP.",
    label: "Pressure",
    value: "pressure",
  },
  {
    info: "Opposing Pokémon can't eat Berries.",
    label: "Unnerve",
    value: "unnerve",
  },
];

const OptionTipSample = () => {
  const [ability, setAbility] = useState("");

  return (
    <Specimen
      label="OptionTip"
      note="Open the list and rest on a row: its tip opens beside it"
    >
      <SelectControl
        ariaLabel="Ability"
        placeholder="Pick an ability"
        className="w-56"
        options={abilityOptions}
        value={ability}
        onValueChange={setAbility}
      />
    </Specimen>
  );
};

export const tipSamples: GallerySamples = {
  "icon-tip": { phoneHeight: 320, Sample: IconTipSample },
  "tip-card": {
    Cover: TipCardCover,
    phoneHeight: 672,
    Sample: TipCardSample,
  },
  "more-tip": { phoneHeight: 320, Sample: MoreTipSample },

  "explanatory-tip": { phoneHeight: 320, Sample: ExplanatoryTipSample },
  "option-tip": { phoneHeight: 480, Sample: OptionTipSample },
  tooltip: { phoneHeight: 480, Sample: TooltipSample },
};

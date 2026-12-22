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

export const tipSamples: GallerySamples = {
  "icon-tip": { phoneHeight: 320, Sample: IconTipSample },
  "tip-card": {
    Cover: TipCardCover,
    phoneHeight: 672,
    Sample: TipCardSample,
  },
  "more-tip": { phoneHeight: 320, Sample: MoreTipSample },
};

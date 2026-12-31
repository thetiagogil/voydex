import { useState } from "react";

import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import {
  AppIcon,
  type AppIconComponent,
  appIcons,
} from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { PickedMark } from "@/shared/components/labels/picked-mark";
import { ProgressDonut } from "@/shared/components/labels/progress-donut";
import { RemovableChip } from "@/shared/components/labels/removable-chip";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { TagLabel } from "@/shared/components/labels/tag-label";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Meter } from "@/shared/components/ui/meter";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

import {
  ActivitySquare,
  ActivitySquareButton,
  activityLevels,
  type ActivityLevel,
} from "@/shared/components/labels/activity-square";
import { GradeScale } from "@/shared/components/labels/grade-scale";
import { Logo } from "@/shared/components/labels/logo";
import { LogoMark } from "@/shared/components/labels/logo-mark";
import { StepNumber } from "@/shared/components/labels/step-number";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

type DrawnIcon = {
  className?: string;
  icon: AppIconComponent;
  label: string;
  use: string;
};

const marks: DrawnIcon[] = [
  { icon: appIcons.product.evolved, label: "Evolution", use: "An evolution" },
  { icon: appIcons.product.battle, label: "Battle", use: "A battle" },
  {
    icon: appIcons.product.gift,
    label: "Gift",
    use: "Something handed to you",
  },
  { icon: appIcons.product.location, label: "Location", use: "A place" },
  {
    icon: appIcons.product.heldItem,
    label: "Item",
    use: "An item without its picture",
  },
  { icon: appIcons.product.shiny, label: "Shiny", use: "A shiny Pokémon" },
];

/* Drawn by `MoveCategoryIcon`, wide and in their own colours. */
const moves: DrawnIcon[] = [
  {
    className: "text-move-physical",
    icon: appIcons.moves.physical,
    label: "Physical",
    use: "moves.physical",
  },
  {
    className: "text-move-special",
    icon: appIcons.moves.special,
    label: "Special",
    use: "moves.special",
  },
  {
    className: "text-move-status",
    icon: appIcons.moves.status,
    label: "Status",
    use: "moves.status",
  },
];

const sizes = ["sm", "md", "lg", "xl"] as const;

/* Every way of catching a Pokémon, so a new one shows up here by itself. */
const ways: DrawnIcon[] = Object.entries(appIcons.ways).map(([slug, icon]) => ({
  icon,
  label: slug.replaceAll("-", " "),
  use: `ways.${slug}`,
}));

const IconRow = ({ icons }: { icons: DrawnIcon[] }) => (
  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {icons.map(({ className, icon, label, use }) => (
      <li key={label} className="flex min-w-0 flex-col gap-1.5">
        <span className={cn("text-calm flex items-end gap-2", className)}>
          {sizes.map((size) => (
            <AppIcon key={size} icon={icon} size={size} />
          ))}
        </span>
        <span className="copy-strong">{label}</span>
        <span className="text-ink-2 copy-meta">{use}</span>
      </li>
    ))}
  </ul>
);

const badgeVariants = [
  "neutral",
  "ok",
  "warn",
  "calm",
  "danger",
  "gold",
] as const;

const statusTones = [
  { label: "In progress", tone: "calm" },
  { label: "Paused", tone: "warn" },
  { label: "Completed", tone: "ok" },
  { label: "Dropped", tone: "danger" },
  { label: "Champion", tone: "gold" },
  { label: "Not started", tone: "neutral" },
] as const;

const discSizes = ["xs", "sm", "md", "lg", "xl"] as const;

const BadgeSample = () => (
  <>
    <Specimen label="Badge variants" note="Plain labels and soft meaning fills">
      {badgeVariants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </Specimen>
    <Specimen label="Badge sizes" note="sm 24px and md 28px">
      <Badge size="sm">sm</Badge>
      <Badge size="md">md</Badge>
      <span className="w-20">
        <Badge size="cell" variant="ok">
          cell
        </Badge>
      </span>
      <Badge size="md" variant="ok">
        <AppIcon icon={appIcons.status.active} />
        With a mark
      </Badge>
    </Specimen>
    <Specimen
      label="Badge, paper"
      note="On a tinted picture or band"
      ground="band"
    >
      <Badge variant="paper">Lv. 48</Badge>
      <Badge variant="paper" size="sm">
        Shiny
      </Badge>
    </Specimen>
  </>
);

const StatusBadgeSample = () => (
  <>
    <Specimen label="On a card" note="The soft fill carries the meaning">
      {statusTones.map((status) => (
        <StatusBadge key={status.label} tone={status.tone}>
          {status.label}
        </StatusBadge>
      ))}
    </Specimen>
    <Specimen
      label='ground="band"'
      note="White on the band, and the dot keeps the meaning"
      ground="band"
    >
      {statusTones.map((status) => (
        <StatusBadge key={status.label} tone={status.tone} ground="band">
          {status.label}
        </StatusBadge>
      ))}
    </Specimen>
    <Specimen label="Sizes, and without the dot">
      <StatusBadge tone="ok" size="sm">
        xs
      </StatusBadge>
      <StatusBadge tone="ok" size="sm">
        sm
      </StatusBadge>
      <StatusBadge tone="ok" size="md">
        md
      </StatusBadge>
      <StatusBadge tone="ok" dot={false}>
        No dot
      </StatusBadge>
    </Specimen>
  </>
);

const TagLabelSample = () => (
  <Specimen
    label="TagLabel"
    note="A label a thing carries: a Play's tag or rule. Never a control"
  >
    <TagLabel>Nuzlocke</TagLabel>
    <TagLabel>First run</TagLabel>
    <TagLabel size="lg">With a friend</TagLabel>
  </Specimen>
);

const RemovableChipSample = () => {
  const [tags, setTags] = useState(["First run", "With a friend"]);

  return (
    <Specimen
      label="RemovableChip"
      note="Something a Play keeps. Hover for the ×"
    >
      {tags.map((tag) => (
        <RemovableChip
          key={tag}
          removeLabel={`Remove ${tag}`}
          onRemove={() =>
            setTags((current) => current.filter((entry) => entry !== tag))
          }
        >
          {tag}
        </RemovableChip>
      ))}
      {tags.length ? null : (
        <ChoiceChip
          variant="add"
          onClick={() => setTags(["First run", "With a friend"])}
        >
          Put them back
        </ChoiceChip>
      )}
    </Specimen>
  );
};

const PickedMarkSample = () => (
  <Specimen label="PickedMark" note="The one picked picture" ground="ground">
    <span className="bg-surface-2 relative h-24 w-20 rounded-sm">
      <PickedMark />
    </span>
    <span className="bg-surface-2 relative h-16 w-14 rounded-sm">
      <PickedMark size="sm" />
    </span>
  </Specimen>
);

const AppIconSample = () => (
  <>
    <Specimen label="appIcons.product" note="Beside their words">
      <IconRow icons={marks} />
    </Specimen>
    <Specimen label="appIcons.moves" note="The games' shapes and colours">
      <IconRow icons={moves} />
    </Specimen>
    <Specimen label="appIcons.ways" note="Beside the way's name">
      <IconRow icons={ways} />
    </Specimen>
  </>
);

const IconDiscSample = () => (
  <>
    <Specimen
      label="IconDisc, quiet"
      note="An icon beside words, in cards and rows"
    >
      {discSizes.map((size) => (
        <IconDisc key={size} size={size}>
          <AppIcon icon={appIcons.actions.settings} />
        </IconDisc>
      ))}
    </Specimen>
    <Specimen label="IconDisc, band" note="On the page band" ground="band">
      {discSizes.map((size) => (
        <IconDisc key={size} size={size} tone="band">
          <AppIcon icon={appIcons.actions.settings} />
        </IconDisc>
      ))}
    </Specimen>
    <Specimen
      label="IconDisc, paper"
      note="A short word on the page's wall, between two teams"
      ground="ground"
    >
      <IconDisc size="lg" tone="paper">
        VS
      </IconDisc>
    </Specimen>
  </>
);

const ProgressDonutSample = () => (
  <>
    <Specimen label="ProgressDonut">
      <ProgressDonut label="Story" value={77} className="w-20" />
      <ProgressDonut label="Pokédex" value={0} className="w-20" />
    </Specimen>
    <Specimen label="white" note="On the red top bar" ground="bar">
      <ProgressDonut size="xs" tone="white" value={40} className="size-5" />
    </Specimen>
  </>
);

const ProgressSample = () => (
  <Specimen
    label="Progress"
    note="How far along"
    className="flex-col flex-nowrap items-stretch"
  >
    <Progress aria-label="Story" value={77} />
    <Progress aria-label="Pokédex" value={12} />
  </Specimen>
);

const MeterSample = () => {
  const [hp, setHp] = useState(100);

  return (
    <Specimen
      label="Meter"
      note="A measurement, in a given colour. HP that changes slides"
      className="flex-col flex-nowrap items-stretch"
    >
      <Meter aria-label="Attack" value={80} max={150} fill="var(--calm)" />
      <Meter aria-label="Speed" value={130} max={150} fill="var(--ok)" />
      <Meter
        aria-label="HP"
        glides
        value={hp}
        fill={hp > 50 ? "var(--ok)" : "var(--warn)"}
      />
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => setHp(hp > 50 ? 30 : 100)}
      >
        Change HP
      </Button>
      <Meter
        aria-label="Your team's chance to win"
        value={35}
        fill="var(--side-yours)"
        rest="var(--side-theirs)"
      />
    </Specimen>
  );
};

const SpinnerSample = () => (
  <Specimen label="Spinner" note="16 and 24px">
    <Spinner />
    <Spinner className="size-6" />
  </Specimen>
);

const StepNumberSample = () => (
  <Specimen label="StepNumber" note="The step you are on, then those ahead">
    <StepNumber number={1} />
    <StepNumber quiet number={2} />
    <StepNumber quiet number={3} />
  </Specimen>
);

const grades = [
  { label: "Weak", tone: "danger" },
  { label: "Fair", tone: "warn" },
  { label: "Good", tone: "ok" },
  { label: "Strong", tone: "ok" },
] as const;

const GradeScaleSample = () => (
  <Specimen
    label="GradeScale"
    note="Lit up to the grade, in the grade's own colour"
    className="flex-col flex-nowrap items-stretch"
  >
    {["Weak", "Fair", "Strong"].map((grade) => (
      <div
        key={grade}
        className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3"
      >
        <span className="copy-label">{grade}</span>
        <GradeScale current={grade} grades={[...grades]} />
      </div>
    ))}
  </Specimen>
);

const LogoSample = () => (
  <>
    <Specimen label="Logo" note="The mark and the name">
      <Logo />
    </Specimen>
    <Specimen label="LogoMark" note="The V on its red disc">
      <LogoMark />
      <LogoMark className="size-18" />
    </Specimen>
  </>
);

/* Four weeks of a Play, one of its days a press away. */
const activityDays: ActivityLevel[] = [
  0, 1, 0, 2, 3, 0, 1, 1, 0, 0, 2, 2, 3, 1, 0, 0, 1, 3, 2, 0, 0, 1, 2, 0, 0, 0,
  0, 0,
];

const ActivitySquareSample = () => (
  <>
    <Specimen label="a month" note="A day opens, one to come stays blank">
      <div className="grid w-56 grid-cols-7 gap-1.5">
        {activityDays.map((level, day) =>
          level ? (
            <ActivitySquareButton
              key={day}
              level={level}
              aria-label={`Day ${day + 1}`}
            />
          ) : (
            <ActivitySquare key={day} level={level} future={day > 23} />
          ),
        )}
      </div>
    </Specimen>
    <Specimen label="legend" note="12px, from less to more">
      <span className="copy-meta text-ink-2 inline-flex items-center gap-1.5">
        Less
        {activityLevels.map((level) => (
          <ActivitySquare key={level} legend level={level} />
        ))}
        More
      </span>
    </Specimen>
  </>
);

export const labelSamples: GallerySamples = {
  badge: { Sample: BadgeSample },
  "status-badge": { Sample: StatusBadgeSample },
  "tag-label": { Sample: TagLabelSample },
  "removable-chip": { Sample: RemovableChipSample },
  "picked-mark": { Sample: PickedMarkSample },
  "app-icon": { Sample: AppIconSample },
  "icon-disc": { Sample: IconDiscSample },
  "progress-donut": { Sample: ProgressDonutSample },
  progress: { Sample: ProgressSample },
  meter: { Sample: MeterSample },
  spinner: { Sample: SpinnerSample },

  "activity-square": { Sample: ActivitySquareSample },
  "grade-scale": { Sample: GradeScaleSample },
  logo: { Sample: LogoSample },
  "step-number": { Sample: StepNumberSample },
};

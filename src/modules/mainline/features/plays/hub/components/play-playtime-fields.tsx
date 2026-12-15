"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group";

/* One part of the playtime: a number with its unit after it. */
const PlaytimeField = ({
  label,
  max,
  onChange,
  unit,
  value,
}: {
  label: string;
  max: number;
  onChange: (value: string) => void;
  unit: string;
  value: string;
}) => (
  <InputGroup>
    <InputGroupInput
      type="number"
      inputMode="numeric"
      aria-label={label}
      min={0}
      max={max}
      value={value}
      placeholder="0"
      className="pl-2.5"
      onChange={(event) => onChange(event.target.value)}
    />
    <InputGroupAddon align="inline-end" aria-hidden>
      {unit}
    </InputGroupAddon>
  </InputGroup>
);

/* A Play's playtime as hours and minutes, both empty for not recorded. */
export const PlayPlaytimeFields = ({
  hours,
  minutes,
  onHoursChange,
  onMinutesChange,
}: {
  hours: string;
  minutes: string;
  onHoursChange: (value: string) => void;
  onMinutesChange: (value: string) => void;
}) => (
  <div className="grid grid-cols-2 gap-2">
    <PlaytimeField
      label="Hours"
      max={9999}
      onChange={onHoursChange}
      unit="h"
      value={hours}
    />
    <PlaytimeField
      label="Minutes"
      max={59}
      onChange={onMinutesChange}
      unit="m"
      value={minutes}
    />
  </div>
);

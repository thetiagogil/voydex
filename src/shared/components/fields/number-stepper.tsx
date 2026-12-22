"use client";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import {
  InputGroup,
  InputGroupInput,
} from "@/shared/components/ui/input-group";

/* A whole number from the field, or null when it holds none. */
export const parseStepperValue = (value: string): number | null => {
  const trimmed = value.trim();
  const number = Number(trimmed);

  return trimmed && Number.isInteger(number) ? number : null;
};

/*
 * One step from `value`, kept between `min` and `max`. An empty field steps
 * to `min` either way, as there is nothing to count from.
 */
export const stepNumber = (
  value: string,
  step: -1 | 1,
  { max, min }: { max: number; min: number },
): number => {
  const current = parseStepperValue(value);

  if (current === null) {
    return min;
  }

  return Math.min(max, Math.max(min, current + step));
};

/*
 * A number you change by one with a tap, such as a level: − and + either
 * side of the field, which also takes a typed number. A tap hands the new
 * number over at once (`onStep`); typing hands over each keystroke
 * (`onValueChange`) and `onCommit` when the field is left or Enter is
 * pressed. The buttons and the field share one height, 36px, and on phones
 * each still takes a 44px tap (the field's reaching past its pill).
 */
export const NumberStepper = ({
  decreaseLabel,
  disabled = false,
  id,
  increaseLabel,
  label,
  max,
  min,
  onCommit,
  onStep,
  onValueChange,
  placeholder = "—",
  value,
}: {
  decreaseLabel: string;
  disabled?: boolean;
  id: string;
  increaseLabel: string;
  /* The field's name, read with its number. */
  label: string;
  max: number;
  min: number;
  onCommit?: () => void;
  onStep: (value: number) => void;
  onValueChange: (value: string) => void;
  placeholder?: string;
  value: string;
}) => {
  const current = parseStepperValue(value);

  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={decreaseLabel}
        disabled={disabled || (current !== null && current <= min)}
        onClick={() => onStep(stepNumber(value, -1, { max, min }))}
      >
        <AppIcon icon={appIcons.actions.decrease} />
      </Button>
      <InputGroup size="sm" className="w-16 px-0">
        <InputGroupInput
          id={id}
          aria-label={label}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={onCommit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onCommit?.();
            }
          }}
          className="[appearance:textfield] px-2 text-center font-bold tabular-nums max-md:h-11 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </InputGroup>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={increaseLabel}
        disabled={disabled || (current !== null && current >= max)}
        onClick={() => onStep(stepNumber(value, 1, { max, min }))}
      >
        <AppIcon icon={appIcons.actions.create} />
      </Button>
    </div>
  );
};

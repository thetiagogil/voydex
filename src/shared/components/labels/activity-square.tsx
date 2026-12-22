import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * One day in an activity chart, or its legend's sample (`legend`, 12px). A
 * day with nothing is an empty square with a thin line; any activity fills
 * it in blue, deeper the more there was, so a day with one never reads like
 * a day with none. A day still to come stays blank.
 */
const levelClassNames = [
  "border-lip border",
  "bg-calm/45",
  "bg-calm/70",
  "bg-calm",
] as const;

export const activityLevels = [0, 1, 2, 3] as const;

export type ActivityLevel = (typeof activityLevels)[number];

type ActivitySquareLook = {
  future?: boolean;
  legend?: boolean;
  level: ActivityLevel;
};

const squareClassName = ({ future, legend, level }: ActivitySquareLook) =>
  cn(
    "rounded-[3px]",
    legend ? "size-3" : "aspect-square",
    future ? "bg-transparent" : levelClassNames[level],
  );

/* A day you can open: its tip on hover, the whole day on a press. */
export const ActivitySquareButton = ({
  className,
  future,
  level,
  ...props
}: Omit<ComponentProps<"button">, "type"> &
  Omit<ActivitySquareLook, "legend">) => (
  <button
    type="button"
    className={cn(squareClassName({ future, level }), "focus-ring", className)}
    {...props}
  />
);

/* A day with nothing to open, or a legend's sample. */
export const ActivitySquare = ({
  className,
  future,
  legend,
  level,
}: ActivitySquareLook & { className?: string }) => (
  <span
    aria-hidden
    className={cn(squareClassName({ future, legend, level }), className)}
  />
);

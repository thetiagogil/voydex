import { cn } from "@/shared/utils/cn";

export type GradeTone = "danger" | "ok" | "warn";

/* A grade's part: its colour when it is the one got, its pale tone when not. */
const partClassNames: Record<GradeTone, { off: string; on: string }> = {
  danger: { off: "bg-danger-soft", on: "bg-danger" },
  ok: { off: "bg-ok-soft", on: "bg-ok" },
  warn: { off: "bg-warn-soft", on: "bg-warn" },
};

/*
 * One part of a grade scale. `on` is the grade that was got, in its full
 * colour; `off` another grade, in its pale tone; `unread` a part of a scale
 * nothing was graded on yet, on the empty track.
 */
export const GradePart = ({
  className,
  state,
  tone,
}: {
  className?: string;
  state: "off" | "on" | "unread";
  tone: GradeTone;
}) => (
  <span
    aria-hidden
    data-slot="grade-part"
    data-state={state}
    className={cn(
      "h-3.5 w-full rounded-full",
      state === "unread" ? "bg-track" : partClassNames[tone][state],
      className,
    )}
  />
);

/*
 * Where something stands on a short scale of grades (Weak, Moderate,
 * Strong): the scale's parts side by side, weakest first, the grade that
 * was got in its full colour and the others pale. It marks a place and
 * never fills up, so a top grade looks complete and a middle one doesn't
 * look unfinished: use `Meter` for a measurement and `Progress` for how far
 * along something is. The words beside it say the grade, so it is only
 * drawn. `current` null draws a scale nothing was graded on yet.
 */
export const GradeScale = ({
  className,
  current,
  grades,
}: {
  className?: string;
  /* The label of the grade that was got. */
  current: string | null;
  /* Weakest first. */
  grades: { label: string; tone: GradeTone }[];
}) => (
  <span
    aria-hidden
    data-slot="grade-scale"
    className={cn("grid gap-1", className)}
    style={{
      gridTemplateColumns: `repeat(${grades.length}, minmax(0, 1fr))`,
    }}
  >
    {grades.map((grade) => (
      <GradePart
        key={grade.label}
        tone={grade.tone}
        state={
          current === null ? "unread" : grade.label === current ? "on" : "off"
        }
      />
    ))}
  </span>
);

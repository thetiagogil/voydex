import { cn } from "@/shared/utils/cn";

export type GradeTone = "danger" | "ok" | "warn";

const litClassNames: Record<GradeTone, string> = {
  danger: "bg-danger",
  ok: "bg-ok",
  warn: "bg-warn",
};

/*
 * One step of a grade scale: lit in the colour of the grade that was got,
 * or the empty track.
 */
export const GradePart = ({
  className,
  lit,
  tone,
}: {
  className?: string;
  lit: boolean;
  /* The colour of the grade that was got, the same on every lit step. */
  tone: GradeTone;
}) => (
  <span
    aria-hidden
    data-slot="grade-part"
    data-lit={lit}
    className={cn(
      "h-3.5 w-full rounded-full",
      lit ? litClassNames[tone] : "bg-track",
      className,
    )}
  />
);

/* How many steps a grade lights: its place among the grades, weakest first. */
export const getLitGradeCount = (
  grades: { label: string }[],
  current: string | null | undefined,
) => grades.findIndex((grade) => grade.label === current) + 1;

/*
 * Where something stands on a short scale of grades (Weak, Moderate,
 * Strong): one step per grade, weakest first, lit up to the grade that was
 * got, all in that grade's colour (one wine step, two amber, three green).
 * Only the grade's own colour shows, so a Strong card never wears a pale
 * red, and the top grade is every step lit: it looks complete whatever the
 * count behind it. It shows a grade, not a measurement: use `Meter` for a
 * measurement and `Progress` for how far along something is. The words
 * beside it say the grade, so it is only drawn. `current` null draws a
 * scale nothing was graded on yet.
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
}) => {
  const litCount = getLitGradeCount(grades, current);
  const tone = grades[litCount - 1]?.tone ?? "ok";

  return (
    <span
      aria-hidden
      data-slot="grade-scale"
      className={cn("grid gap-1", className)}
      style={{
        gridTemplateColumns: `repeat(${grades.length}, minmax(0, 1fr))`,
      }}
    >
      {grades.map((grade, index) => (
        <GradePart key={grade.label} tone={tone} lit={index < litCount} />
      ))}
    </span>
  );
};

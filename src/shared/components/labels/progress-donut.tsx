import { cn } from "@/shared/utils/cn";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type ProgressDonutProps = {
  className?: string;
  /* What it measures, as the meter's accessible name (not read at `xs`). */
  label?: string;
  /*
   * `sm` for a ring under 64px (Home's Continue card): its figure a step
   * smaller. `xs` for an icon-sized ring (the bar's offline status), with
   * no figure: its label says it.
   */
  size?: "md" | "sm" | "xs";
  /* `white` on the red top bar, where the progress blue is hard to see. */
  tone?: "progress" | "white";
  /* 0 to 100. */
  value: number;
};

/*
 * A ring that fills clockwise in the progress blue, like an EXP bar, with the figure in its
 * middle: a progress metric that fits a tile, such as Overview's trackers.
 */
export const ProgressDonut = ({
  className,
  label,
  size = "md",
  tone = "progress",
  value,
}: ProgressDonutProps) => {
  const percentage = Math.round(Math.min(Math.max(value, 0), 100));

  return (
    <div
      {...(size === "xs"
        ? /* An icon-sized ring: what it shows is said by what holds it. */
          { "aria-hidden": true }
        : {
            "aria-label": label,
            "aria-valuemax": 100,
            "aria-valuemin": 0,
            "aria-valuenow": percentage,
            role: "meter",
          })}
      className={cn(
        "relative grid aspect-square place-items-center",
        className,
      )}
    >
      {/*
       * Sized to the ring's box, so a button's own icon size (a small
       * button's 14px) never shrinks it into a corner.
       */}
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={size === "xs" ? 16 : 11}
          className={tone === "white" ? "stroke-white/30" : "stroke-track"}
        />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={size === "xs" ? 16 : 11}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - percentage / 100)}
          className={cn(
            "transition-[stroke-dashoffset] duration-700",
            tone === "white" ? "stroke-white" : "stroke-progress",
            percentage === 0 && "opacity-0",
          )}
        />
      </svg>
      {size === "xs" ? null : (
        <span
          className={cn(
            "font-display relative leading-none font-semibold tracking-tight tabular-nums",
            size === "sm" ? "text-17" : "text-20",
          )}
        >
          {percentage}
          <small className="text-ink-3 ml-px text-[0.55em]">%</small>
        </span>
      )}
    </div>
  );
};

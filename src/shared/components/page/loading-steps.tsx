import { LogoMark } from "@/shared/components/labels/logo-mark";
import { Progress } from "@/shared/components/ui/progress";

type LoadingStepsProps = {
  /* More on the step at hand, such as "10 of 22 games". */
  detail?: string | null;
  /* How far the whole wait is, 0 to 100, over all of its steps. */
  percent: number;
  /* Writes the figure in the bar, for a wait long enough to read it. */
  showFigure?: boolean;
  /* What the step at hand does, such as "Downloading game data". */
  step: string;
  title: string;
};

/*
 * The one loading screen of the app: the V, a title, and one thick progress
 * bar for the whole wait, with what the step at hand does under it. Every
 * wait the app shows before it opens (the device opening, the account
 * opening, the pages being read) is a share of the same bar by how long it
 * takes, so the bar climbs once from start to end and its figure is how
 * much of the wait is behind you. A wait of a moment shows the bar alone.
 */
export const LoadingSteps = ({
  detail,
  percent,
  showFigure = false,
  step,
  title,
}: LoadingStepsProps) => (
  <div
    role="status"
    className="mx-auto flex w-full max-w-sm flex-col items-center gap-3 text-center"
  >
    <LogoMark className="size-18" />
    <p className="title-card mt-2">{title}</p>
    <Progress
      aria-label={title}
      value={percent}
      showValue={showFigure}
      thick
      className="mt-1 w-full max-w-72"
    />
    <p className="text-ink-3 copy-label">{step}</p>
    {/* Its line is always there, so nothing moves between steps. */}
    <p className="text-ink-2 copy-body min-h-12 max-w-xs">{detail}</p>
  </div>
);

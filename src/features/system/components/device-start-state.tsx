import type { PrepareStep } from "@/platform/local-db/prepare-device";
import {
  getDeviceFraction,
  getStartupPercent,
  getStartupShares,
  getStartupSteps,
  getStartupTitle,
  startupStepLabels,
} from "@/platform/local-db/startup-steps";
import { LoadingSteps } from "@/shared/components/page/loading-steps";

const onceNote = "Setting up Voydex on this device. This happens once.";

/* What opening the device is doing, when it is more than opening. */
const describeStep = (step: PrepareStep | null, isNew: boolean) => {
  switch (step?.step) {
    case "updating":
      return "Updating the data on this device. A copy is kept until it's done.";
    case "carrying":
      return "Bringing your data to the new version. This happens once.";
    case "engine":
      return isNew ? onceNote : null;
    case "base":
      return onceNote;
    case "game-data":
      return "New game data came out. Your Plays and Plans stay as they are.";
    default:
      return null;
  }
};

/* Megabytes with one decimal, as the bar's line writes them. */
const toMb = (bytes: number) => (bytes / 1_000_000).toFixed(1);

/* A step long enough to read a figure on a device that isn't new. */
const isLongStep = (step: PrepareStep | null) =>
  step?.step === "updating" ||
  step?.step === "carrying" ||
  step?.step === "game-data";

/*
 * The start screen: the first share of the app's one loading bar, alone on
 * the wall while the device database opens and, then, the app's pages are
 * read. Right after Log in (`withAccount`) the account's opening follows on
 * the next screen, as the next shares of the same bar. A new device
 * (`isNew`) downloads the database's own files first, the longest wait
 * there is, so its line says how many megabytes are in.
 */
export const DeviceStartState = ({
  isNew = false,
  pages = false,
  step,
  withAccount = false,
}: {
  /* The visit began on a new device. */
  isNew?: boolean;
  /* The device is open: the app's pages are being read. */
  pages?: boolean;
  step: PrepareStep | null;
  withAccount?: boolean;
}) => {
  const steps = getStartupSteps(withAccount);
  const key = pages ? "pages" : "device";
  const engine =
    !pages && isNew && step?.step === "engine" ? step.progress : null;

  return (
    <LoadingSteps
      title={getStartupTitle(withAccount)}
      step={
        engine
          ? `Downloading Voydex, ${toMb(engine.done)} of ${toMb(engine.total)} MB`
          : startupStepLabels[key]
      }
      percent={getStartupPercent({
        current: steps.indexOf(key),
        fraction: pages ? 0 : getDeviceFraction(step, isNew),
        shares: getStartupShares(withAccount, isNew),
      })}
      showFigure={withAccount || isNew || isLongStep(step)}
      detail={pages ? null : describeStep(step, isNew)}
    />
  );
};

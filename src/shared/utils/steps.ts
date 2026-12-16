/*
 * Long work written as a generator that yields between its steps, so it can
 * run all at once or give the page a moment between steps.
 */
export type Steps<Result> = Generator<void, Result, void>;

/* Runs every step at once. */
export const runSteps = <Result>(steps: Steps<Result>): Result => {
  let step = steps.next();

  while (!step.done) {
    step = steps.next();
  }

  return step.value;
};

/* Lets the page draw and answer taps before the next step. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/*
 * Runs the steps a few at a time, pausing once a batch has taken this long
 * (in ms), so the page stays responsive.
 */
export const runStepsPaced = async <Result>(
  steps: Steps<Result>,
  budget = 16,
): Promise<Result> => {
  let started = performance.now();
  let step = steps.next();

  while (!step.done) {
    if (performance.now() - started >= budget) {
      await pause();
      started = performance.now();
    }

    step = steps.next();
  }

  return step.value;
};

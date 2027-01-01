import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { followSaved, useSavedValues } from "./use-saved-values";

const before = { name: "Red", playtime: "", trainer: "Ash" };

describe("followSaved", () => {
  it("keeps what you typed since the save and takes the rest", () => {
    expect(
      followSaved({ ...before, trainer: "Misty" }, before, {
        name: "Red run",
        playtime: "5",
        trainer: "Ash",
      }),
    ).toEqual({ name: "Red run", playtime: "5", trainer: "Misty" });
  });

  it("keeps a field you emptied", () => {
    expect(
      followSaved({ ...before, trainer: "" }, before, before).trainer,
    ).toBe("");
  });
});

/*
 * The form saves `written`, you type `typed`, then the page reads `read`.
 * Each step is a state update while drawing, which the server draws through.
 */
const Form = ({
  read,
  typed,
  written,
}: {
  read: typeof before;
  typed: Partial<typeof before>;
  written: typeof before;
}) => {
  const [step, setStep] = useState(0);
  const { saved, setSaved, setValues, values } = useSavedValues(
    step < 2 ? before : read,
  );

  if (step === 0) {
    setValues(written);
    setSaved(written);
    setStep(1);
  } else if (step === 1) {
    setValues((current) => ({ ...current, ...typed }));
    setStep(2);
  }

  return [values.name, values.trainer, saved.name, saved.trainer].join("|");
};

describe("useSavedValues", () => {
  it("keeps what was typed between a save and the page reading it", () => {
    expect(
      renderToStaticMarkup(
        <Form
          read={{ ...before, name: "Red run" }}
          typed={{ trainer: "Misty" }}
          written={{ ...before, name: "Red run " }}
        />,
      ),
    ).toBe("Red run|Misty|Red run|Ash");
  });

  it("shows what was saved when nothing was typed since", () => {
    expect(
      renderToStaticMarkup(
        <Form
          read={{ ...before, name: "Red run" }}
          typed={{}}
          written={{ ...before, name: "Red run " }}
        />,
      ),
    ).toBe("Red run|Ash|Red run|Ash");
  });
});

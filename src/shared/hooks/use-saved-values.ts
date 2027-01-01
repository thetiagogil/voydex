"use client";

import { useState } from "react";

import { isSameData } from "@/shared/utils/same-data";

/*
 * A form's values once what is saved changed from `before` to `now`: a
 * field still as it was saved takes the new value, and one you changed
 * since keeps yours.
 */
export const followSaved = <Values extends object>(
  values: Values,
  before: Values,
  now: Values,
): Values => {
  const next = { ...now };

  for (const key of Object.keys(now) as (keyof Values)[]) {
    if (!isSameData(values[key], before[key])) next[key] = values[key];
  }

  return next;
};

/*
 * The fields of a form that saves in place, and what is saved under them.
 * The page reads its data again after every save, and you may have typed on
 * by then: the form follows the new data and keeps what isn't saved yet.
 * Never key such a form by its data, which starts it over and drops that.
 * Call `setSaved` with what a save wrote, so only later changes count as
 * unsaved.
 */
export const useSavedValues = <Values extends object>(incoming: Values) => {
  const [values, setValues] = useState(incoming);
  const [saved, setSaved] = useState(incoming);
  const [served, setServed] = useState(incoming);

  if (!isSameData(served, incoming)) {
    setServed(incoming);
    setSaved(incoming);
    setValues(followSaved(values, saved, incoming));
  }

  return { saved, setSaved, setValues, values };
};

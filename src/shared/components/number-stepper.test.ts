import { describe, expect, it } from "vitest";

import { parseStepperValue, stepNumber } from "./number-stepper";

describe("parseStepperValue", () => {
  it("reads a whole number, and nothing from an empty or broken field", () => {
    expect(parseStepperValue(" 48 ")).toBe(48);
    expect(parseStepperValue("")).toBeNull();
    expect(parseStepperValue("4.5")).toBeNull();
    expect(parseStepperValue("abc")).toBeNull();
  });
});

describe("stepNumber", () => {
  const range = { max: 100, min: 1 };

  it("steps by one either way", () => {
    expect(stepNumber("48", 1, range)).toBe(49);
    expect(stepNumber("48", -1, range)).toBe(47);
  });

  it("stays between the ends", () => {
    expect(stepNumber("100", 1, range)).toBe(100);
    expect(stepNumber("1", -1, range)).toBe(1);
    expect(stepNumber("250", -1, range)).toBe(100);
  });

  it("starts an empty field at the lowest number", () => {
    expect(stepNumber("", 1, range)).toBe(1);
    expect(stepNumber("", -1, range)).toBe(1);
  });
});

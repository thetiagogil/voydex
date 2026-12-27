import { describe, expect, it } from "vitest";

import type {
  TeamMemberEditorField,
  TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import {
  describeQuickEdit,
  getQuickEditBase,
  isQuickEditChange,
  isTypedQuickEdit,
  withQuickEdit,
  type QuickEditValue,
} from "./team-member-quick-edit";

const saved: TeamMemberEditorValues = {
  abilityId: "65",
  ballItemId: "",
  gender: "male",
  hasGigantamaxFactor: false,
  heldItemId: "",
  isShiny: false,
  level: "48",
  metLevel: "",
  metLocation: ["", ""],
  moveIds: ["1", "2", "", ""],
  natureId: "",
  nickname: "Buddy",
  notes: "",
  slot: "1",
  teraTypeId: "",
};

const names: Record<string, string> = {
  "1": "Pound",
  "2": "Growl",
  "3": "Leaf Blade",
  "65": "Overgrow",
  "211": "Leftovers",
};
const nameOf = (_field: TeamMemberEditorField, value: string) =>
  names[value] ?? value;

const pendingOf = (entries: [TeamMemberEditorField, QuickEditValue][]) =>
  new Map(entries);

describe("getQuickEditBase", () => {
  it("lays a change still on its way over what is saved", () => {
    const pending = pendingOf([["heldItemId", "211"]]);

    expect(getQuickEditBase(saved, pending)).toEqual({
      ...saved,
      heldItemId: "211",
    });
    expect(pending.size).toBe(1);
  });

  it("keeps an earlier change when a later one is laid over it", () => {
    const pending = pendingOf([
      ["heldItemId", "211"],
      ["isShiny", true],
    ]);
    const base = getQuickEditBase(saved, pending);

    /* The second save sends both, so it never takes the first back. */
    expect(base.heldItemId).toBe("211");
    expect(base.isShiny).toBe(true);
  });

  it("drops a change once what is saved shows it", () => {
    const pending = pendingOf([
      ["level", "49"],
      ["moveIds", ["1", "2", "3", ""]],
    ]);
    const landed = {
      ...saved,
      level: "49",
      moveIds: ["1", "2", "3", ""] as TeamMemberEditorValues["moveIds"],
    };

    expect(getQuickEditBase(landed, pending)).toEqual(landed);
    expect(pending.size).toBe(0);
  });
});

describe("withQuickEdit", () => {
  it("changes one field and keeps the rest", () => {
    expect(withQuickEdit(saved, "natureId", "3")).toEqual({
      ...saved,
      natureId: "3",
    });
  });
});

describe("isQuickEditChange", () => {
  it("is a change only when the value differs from what is saved", () => {
    expect(isQuickEditChange(saved, "level", "49")).toBe(true);
    expect(isQuickEditChange(saved, "level", "48")).toBe(false);
    expect(isQuickEditChange(saved, "isShiny", true)).toBe(true);
    expect(isQuickEditChange(saved, "moveIds", ["1", "2", "", ""])).toBe(false);
    expect(isQuickEditChange(saved, "moveIds", ["1", "3", "", ""])).toBe(true);
  });

  it("leaves out spaces round typed words, as the save trims them", () => {
    expect(isQuickEditChange(saved, "nickname", " Buddy ")).toBe(false);
    expect(isQuickEditChange(saved, "nickname", "Bud")).toBe(true);
  });

  it("reads a met place by its place and its typed name", () => {
    const typed = {
      ...saved,
      metLocation: ["", "Route 1"] as [string, string],
    };

    expect(isQuickEditChange(typed, "metLocation", ["", " Route 1 "])).toBe(
      false,
    );
    expect(isQuickEditChange(typed, "metLocation", ["", "Route 2"])).toBe(true);
    expect(isQuickEditChange(typed, "metLocation", ["88", ""])).toBe(true);
  });
});

describe("isTypedQuickEdit", () => {
  it("waits for typed fields and saves picks at once", () => {
    expect(isTypedQuickEdit("nickname", "", "B")).toBe(true);
    expect(isTypedQuickEdit("level", "4", "40")).toBe(true);
    expect(isTypedQuickEdit("notes", "", "Fast")).toBe(true);
    expect(isTypedQuickEdit("heldItemId", "", "249")).toBe(false);
    expect(isTypedQuickEdit("isShiny", false, true)).toBe(false);
    expect(
      isTypedQuickEdit("moveIds", ["", "", "", ""], ["52", "", "", ""]),
    ).toBe(false);
  });

  it("waits while a met place is typed, and saves one picked or taken off at once", () => {
    expect(isTypedQuickEdit("metLocation", ["", ""], ["", "Pok"])).toBe(true);
    expect(isTypedQuickEdit("metLocation", ["", "Pok"], ["", ""])).toBe(true);
    expect(isTypedQuickEdit("metLocation", ["", "Pok"], ["88", ""])).toBe(
      false,
    );
    expect(isTypedQuickEdit("metLocation", ["88", ""], ["", ""])).toBe(false);
  });
});

describe("describeQuickEdit", () => {
  const say = (field: TeamMemberEditorField, value: QuickEditValue) =>
    describeQuickEdit(saved, withQuickEdit(saved, field, value), nameOf);

  it("names the change in a few words", () => {
    expect(say("level", "49")).toBe("Level 49");
    expect(say("heldItemId", "211")).toBe("Held item Leftovers");
    expect(say("moveIds", ["1", "3", "", ""])).toBe("Moves Pound, Leaf Blade");
  });

  it("says when a fact is emptied", () => {
    expect(say("abilityId", "")).toBe("Ability cleared");
  });

  it("reads the ticks as words", () => {
    expect(say("isShiny", true)).toBe("Shiny");
    expect(say("hasGigantamaxFactor", true)).toBe("Can Gigantamax");
    expect(describeQuickEdit({ ...saved, isShiny: true }, saved, nameOf)).toBe(
      "Not shiny",
    );
  });

  it("says nothing when nothing changed", () => {
    expect(describeQuickEdit(saved, saved, nameOf)).toBeNull();
  });
});

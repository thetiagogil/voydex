import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  groupMoveSlotOptions,
  MoveSlotSelect,
  type MoveSlotOption,
} from "./move-slot-select";

const move = (
  label: string,
  learn: MoveSlotOption["learn"] = null,
): MoveSlotOption => ({ label, learn, value: label });
const levelUp = (level: number) => ({
  detail: `Lv. ${level}`,
  label: "Level up",
  methodOrder: 1,
  order: level,
});
const tm = (number: number) => ({
  detail: `TM ${number}`,
  label: "TM",
  methodOrder: 2,
  order: number,
});

describe("groupMoveSlotOptions", () => {
  it("groups by how it's learned, in order, the empty choice first", () => {
    const groups = groupMoveSlotOptions(move("Empty move slot"), [
      move("Swift", tm(32)),
      move("Growl", levelUp(1)),
      move("Protect", tm(7)),
      move("Scary Face", levelUp(12)),
      move("Old Move"),
    ]);

    expect(
      groups.map((group) => [
        group.value,
        group.items.map((item) => item.label),
      ]),
    ).toEqual([
      ["", ["Empty move slot"]],
      ["Level up", ["Growl", "Scary Face"]],
      ["TM", ["Protect", "Swift"]],
      ["Others it knows", ["Old Move"]],
    ]);
  });
});

/* The classes of the element named `label`. */
const classesOf = (html: string, label: string) =>
  html.match(new RegExp(`<[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? "";

describe("MoveSlotSelect", () => {
  it("is a field like every other select: a 48px white pill with an outline", () => {
    for (const value of [null, "Ember"]) {
      const trigger = classesOf(
        renderToStaticMarkup(
          <MoveSlotSelect
            slot={1}
            value={value}
            onValueChange={() => {}}
            options={[{ label: "Ember", typeSlug: "fire", value: "Ember" }]}
          />,
        ),
        `Move 1: ${value ?? "Empty move slot"}`,
      );

      expect(trigger).toContain("rounded-full");
      expect(trigger).toContain('data-size="default"');
      expect(trigger).toContain("border-lip");
      expect(trigger).toContain("bg-surface");
      /* Never the old tinted tile: the type shows as its icon. */
      expect(trigger).not.toMatch(/rounded-sm|color-mix|h-13/);
    }
  });
});

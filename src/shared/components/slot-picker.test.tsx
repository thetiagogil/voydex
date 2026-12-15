import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SlotPicker, type SlotPickerSlot } from "./slot-picker";

const slot = (overrides: Partial<SlotPickerSlot> = {}): SlotPickerSlot => ({
  label: "Move to slot 1",
  mark: "1",
  value: 1,
  ...overrides,
});

const render = (
  slots: SlotPickerSlot[],
  { label, selected = null }: { label?: string; selected?: number | null } = {},
) =>
  renderToStaticMarkup(
    <SlotPicker
      ariaLabel="Move to slot"
      groups={[{ label, slots }]}
      onPick={() => {}}
      selected={selected}
    />,
  );

type ButtonProps = { "aria-label": string; onClick: () => void };

/* Every button the picker draws, found without a browser. */
const buttonsOf = (node: ReactNode): ReactElement<ButtonProps>[] => {
  if (Array.isArray(node)) return node.flatMap(buttonsOf);
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  if (node.type === "button") return [node as ReactElement<ButtonProps>];

  return typeof node.type === "function"
    ? buttonsOf((node.type as (props: unknown) => ReactNode)(node.props))
    : buttonsOf(node.props.children);
};

describe("SlotPicker", () => {
  it("dashes the place a previewed move leaves, and fills only the picked one, with no outline round it", () => {
    const html = render(
      [
        slot({ tone: "from" }),
        slot({ label: "Move to slot 2", mark: "2", value: 2 }),
      ],
      { selected: 2 },
    );

    expect(html.match(/border-dashed/g)).toHaveLength(1);
    expect(html.match(/bg-select-soft/g)).toHaveLength(1);
    /* A pick is filled: an accent outline round it reads as an error. */
    expect(html).not.toContain("border-calm");
  });

  it("hands the picked slot's value to onPick, slot 0 included", () => {
    const picked: number[] = [];
    const buttons = buttonsOf(
      <SlotPicker
        ariaLabel="Move to slot"
        groups={[
          {
            slots: [
              slot({ label: "Slot 1", mark: "1", value: 0 }),
              slot({ label: "Slot 2", mark: "2", value: 1 }),
            ],
          },
        ]}
        onPick={(value) => picked.push(value)}
        selected={0}
      />,
    );

    buttons.forEach((button) => button.props.onClick());

    expect(picked).toEqual([0, 1]);
  });

  it("is one named group of buttons, each read by its label", () => {
    const html = render([
      slot(),
      slot({ label: "Move to slot 2", mark: "2", value: 2 }),
    ]);

    expect(html).toContain('role="group" aria-label="Move to slot"');
    expect(html.match(/<button/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Move to slot 2"');
  });

  it("marks only the picked slot as pressed, in the selected tint", () => {
    const html = render(
      [slot(), slot({ label: "Move to slot 2", mark: "2", value: 2 })],
      { selected: 2 },
    );

    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(1);
    expect(html.match(/bg-select-soft/g)).toHaveLength(1);
  });

  it("keeps an open slot's place with the dashed circle, and shows its mark", () => {
    const html = render([slot({ mark: "R1" })]);

    expect(html).toContain("empty-slot");
    expect(html).toContain(">R1<");
  });

  it("disables a slot that can't be picked and says why", () => {
    const html = render([
      slot({ disabledReason: "Your team needs at least one Pokémon." }),
    ]);

    expect(html).toContain("disabled");
    // The reason is a tip on hover, never the browser's own title.
    expect(html).toContain('data-slot="tooltip-trigger"');
    expect(html).not.toContain("title=");
  });

  it("draws a group's word above its row when it has one", () => {
    expect(render([slot()], { label: "Reserve" })).toContain("Reserve</p>");
    expect(render([slot()])).not.toContain("<p");
  });

  it("draws a sprite and an open slot's circle at one size, so the number never moves", () => {
    const sprite = render([
      slot({ image: { name: "Leaf", url: "https://example.test/leaf.png" } }),
    ]);
    const open = render([slot()]);

    expect(sprite).toContain("size-8");
    expect(open).toContain("size-8");
    expect(open).not.toContain("size-7");
  });

  it("shows who sits in a slot", () => {
    const html = render([
      slot({ image: { name: "Leaf", url: "https://example.test/leaf.png" } }),
    ]);

    expect(html).toContain("leaf.png");
    expect(html).not.toContain("empty-slot");
  });

  it("draws every slot as a pill, round as every other control", () => {
    const buttons =
      render([
        slot(),
        slot({ label: "Move to slot 2", mark: "2", value: 2 }),
        slot({ disabledReason: "Full", label: "Move to slot 3", value: 3 }),
      ]).match(/<button[^>]*>/g) ?? [];

    expect(buttons).toHaveLength(3);

    for (const button of buttons) {
      expect(button).toContain("rounded-full");
      expect(button).not.toContain("rounded-sm");
    }
  });
});

import { describe, expect, it, vi } from "vitest";

import type {
  TeamMemberEditorField,
  TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import { createQuickEditQueue } from "./team-member-quick-edit-queue";
import type { QuickEditValue } from "./team-member-quick-edit";

const record: TeamMemberEditorValues = {
  abilityId: "",
  ballItemId: "",
  gender: "unknown",
  hasGigantamaxFactor: false,
  heldItemId: "",
  isShiny: false,
  level: "48",
  metLevel: "",
  metLocation: ["", ""],
  moveIds: ["", "", "", ""],
  natureId: "",
  nickname: "",
  notes: "",
  slot: "1",
  teraTypeId: "",
};

/*
 * A device that saves when told: each save waits for `land`, then the
 * page shows the record (`setSaved`), as a device read after a save does.
 */
const setUp = ({
  check = () => null,
  fail = new Set<number>(),
}: {
  check?: (values: TeamMemberEditorValues) => string | null;
  fail?: Set<number>;
} = {}) => {
  const queue = createQuickEditQueue(record, { waitMs: 50 });
  const sent: TeamMemberEditorValues[] = [];
  const failed: [TeamMemberEditorField, string][] = [];
  const done: [TeamMemberEditorField, QuickEditValue, boolean][] = [];
  let shown = record;

  queue.setHandlers({
    check,
    onFailed: (field, message) => failed.push([field, message]),
    onSaved: ({ field, undo, value }) => done.push([field, value, undo]),
    save: async (values) => {
      sent.push(values);

      if (fail.has(sent.length)) {
        return "Unable to save those changes.";
      }

      /* The page reads the record again a moment later. */
      shown = values;
      setTimeout(() => queue.setSaved(shown), 5);
      return null;
    },
  });

  return { done, failed, queue, sent };
};

describe("createQuickEditQueue", () => {
  it("sends two quick picks one after the other, the second keeping the first", async () => {
    const { done, queue, sent } = setUp();

    queue.enqueue("heldItemId", "211");
    queue.enqueue("isShiny", true);
    await queue.idle();

    expect(sent).toHaveLength(2);
    expect(sent[1]).toMatchObject({ heldItemId: "211", isShiny: true });
    expect(done.map(([field]) => field)).toEqual(["heldItemId", "isShiny"]);
  });

  it("builds each save from what the page shows after the one before", async () => {
    const queue = createQuickEditQueue(record, { waitMs: 1000 });
    const sent: TeamMemberEditorValues[] = [];

    queue.setHandlers({
      check: () => null,
      onFailed: () => undefined,
      onSaved: () => undefined,
      save: async (values) => {
        sent.push(values);
        /* The first save also sets a Tera Type, as a mask does. */
        setTimeout(
          () =>
            queue.setSaved(
              sent.length === 1 ? { ...values, teraTypeId: "11" } : values,
            ),
          5,
        );
        return null;
      },
    });

    queue.enqueue("heldItemId", "2350");
    queue.enqueue("natureId", "3");
    await queue.idle();

    expect(sent[1]).toMatchObject({
      heldItemId: "2350",
      natureId: "3",
      teraTypeId: "11",
    });
  });

  it("drops only its own change when a save fails, never a newer pick", async () => {
    const { done, failed, queue, sent } = setUp({ fail: new Set([1]) });

    queue.enqueue("heldItemId", "1");
    queue.enqueue("heldItemId", "2");
    await queue.idle();

    expect(failed).toEqual([["heldItemId", "Unable to save those changes."]]);
    expect(sent[1].heldItemId).toBe("2");
    expect(done).toEqual([["heldItemId", "2", false]]);
  });

  it("refuses a value the record can't take at once, and never sends it", async () => {
    const { failed, queue, sent } = setUp({
      check: (values) =>
        Number(values.level) > 100 ? "Level must be from 1 to 100." : null,
    });

    queue.enqueue("level", "150");
    queue.enqueue("isShiny", true);
    await queue.idle();

    expect(failed).toEqual([["level", "Level must be from 1 to 100."]]);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ isShiny: true, level: "48" });
    expect(queue.getPending()).toEqual({});
  });

  it("saves nothing when the value is what is saved", async () => {
    const { queue, sent } = setUp();

    queue.enqueue("level", "48");
    queue.enqueue("nickname", "  ");
    await queue.idle();

    expect(sent).toHaveLength(0);
  });

  it("goes on after a save that throws", async () => {
    const queue = createQuickEditQueue(record, { waitMs: 20 });
    const failed: string[] = [];
    let calls = 0;

    queue.setHandlers({
      check: () => null,
      onFailed: (_field, message) => failed.push(message),
      onSaved: () => undefined,
      save: async () => {
        calls += 1;

        if (calls === 1) {
          throw new Error("The device is busy.");
        }

        return null;
      },
    });

    queue.enqueue("isShiny", true);
    queue.enqueue("level", "50");
    await queue.idle();

    expect(failed).toEqual(["The device is busy."]);
    expect(calls).toBe(2);
  });

  it("shows a change as pending until the page shows it saved", async () => {
    const { queue } = setUp();
    const changed = vi.fn();

    queue.subscribe(changed);
    queue.enqueue("natureId", "3");

    expect(queue.getPending()).toEqual({ natureId: "3" });
    await queue.idle();
    expect(queue.getPending()).toEqual({});
    expect(changed).toHaveBeenCalled();
  });
});

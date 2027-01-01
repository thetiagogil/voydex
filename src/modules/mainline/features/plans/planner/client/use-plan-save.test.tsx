import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock(
  "@/modules/mainline/features/plans/planner/client/save-plan-action",
  () => ({ savePlanAction: vi.fn() }),
);

import { usePlanSave } from "./use-plan-save";
import { newPlanMember } from "./use-planner-team";

const member = (formId: number, slot: number) => ({
  ...newPlanMember({ formId, speciesId: formId } as Parameters<
    typeof newPlanMember
  >[0]),
  slot,
});
const contents = (...formIds: number[]) => ({
  expansions: [],
  members: formIds.map((formId, index) => member(formId, index + 1)),
  name: "Kanto",
  versionGameSlug: "red",
  versionGroupSlug: "red-blue",
});

/* A saved Plan on screen, read again with a newer save under it. */
const Planner = ({
  onSavedRead,
  shown,
}: {
  onSavedRead: (keepsTeam: boolean) => void;
  shown: ReturnType<typeof contents>;
}) => {
  const [isReadAgain, setIsReadAgain] = useState(false);
  const { isDirty } = usePlanSave({
    contents: shown,
    onSavedRead,
    planId: "plan",
    savedAt: isReadAgain ? "2027-01-01T10:01:00Z" : "2027-01-01T10:00:00Z",
    savedContents: contents(3, 6),
    trainerId: "trainer",
  });

  if (!isReadAgain) setIsReadAgain(true);

  return isDirty ? "unsaved" : "saved";
};

describe("usePlanSave", () => {
  it("keeps a team changed since the save when the Plan is read again", () => {
    const onSavedRead = vi.fn();

    expect(
      renderToStaticMarkup(
        <Planner onSavedRead={onSavedRead} shown={contents(3, 6, 9)} />,
      ),
    ).toBe("unsaved");
    expect(onSavedRead.mock.calls).toEqual([[true]]);
  });

  it("shows the Plan read again when nothing changed since", () => {
    const onSavedRead = vi.fn();

    expect(
      renderToStaticMarkup(
        <Planner onSavedRead={onSavedRead} shown={contents(3, 6)} />,
      ),
    ).toBe("saved");
    expect(onSavedRead.mock.calls).toEqual([[false]]);
  });
});

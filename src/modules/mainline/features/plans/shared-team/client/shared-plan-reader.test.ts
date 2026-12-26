import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkPlannerGameSwitchAction } from "@/modules/mainline/features/plans/planner/client/planner-game-switch-action";
import { encodeTeamShare } from "@/modules/mainline/shared/utils/team-share-code";
import { fetchPrebuiltData } from "@/platform/prebuilt-data/use-prebuilt-data";

import { readSharedPlan } from "./shared-plan-reader";

vi.mock("@/platform/prebuilt-data/use-prebuilt-data", () => ({
  fetchPrebuiltData: vi.fn(),
}));
vi.mock(
  "@/modules/mainline/features/plans/planner/client/planner-game-switch-action",
  () => ({ checkPlannerGameSwitchAction: vi.fn() }),
);

const form = (id: number) => ({
  id,
  name: `Form ${id}`,
  planFormId: id,
  slug: `form-${id}`,
  speciesId: id / 100,
});
const data = {
  abilities: [{ id: 65, name: "Overgrow" }],
  abilityEffects: [],
  formTypes: [],
  forms: [form(100), form(200)],
  games: [
    {
      expansionVersionGroupIds: [],
      generationId: 1,
      id: 1,
      name: "Pokémon Red",
      slug: "red",
      versionGroupId: 1,
      versionGroupSlug: "rb",
    },
  ],
  idMoves: [],
  itemEffects: [],
  items: [],
  moveEffects: [],
  moveFigures: [],
  moveOverrides: [],
  moves: [
    { id: 1, name: "Pound" },
    { id: 2, name: "Karate Chop" },
  ],
  natures: [],
  teraTypes: [],
  types: [],
  versionGroups: [],
};
const code = encodeTeamShare({
  gameId: 1,
  slots: [
    { build: null, formId: 100, moveIds: [1, 2], nickname: "Bud" },
    { build: null, formId: 200, moveIds: [1], nickname: null },
  ],
});
const kept = {
  abilityId: null,
  formId: 100,
  gender: null,
  heldItemId: null,
  moveIds: [1, null, null, null] as [number, null, null, null],
  natureId: null,
  notes: null,
  slot: 1,
  speciesId: 1,
};

beforeEach(() => {
  vi.mocked(fetchPrebuiltData).mockReset().mockResolvedValue(data);
  vi.mocked(checkPlannerGameSwitchAction).mockReset();
});

describe("readSharedPlan", () => {
  it("keeps what the game's Planner can have and says what it can't", async () => {
    vi.mocked(checkPlannerGameSwitchAction).mockResolvedValue({
      changed: [],
      kept: [kept],
      removedFormIds: [200],
      status: "success",
      versionGroupName: "Red / Blue",
    });

    expect(await readSharedPlan(code)).toMatchObject({
      plan: {
        loss: "Left out 1 Pokémon and 1 move a Plan for Red can't have.",
        members: [kept],
        name: "Shared Red team",
      },
      status: "ready",
    });
  });

  it("makes no empty Plan", async () => {
    vi.mocked(checkPlannerGameSwitchAction).mockResolvedValue({
      changed: [],
      kept: [],
      removedFormIds: [100, 200],
      status: "success",
      versionGroupName: "Red / Blue",
    });

    expect(await readSharedPlan(code)).toMatchObject({
      canRetry: false,
      status: "error",
    });
  });

  it("offers another try only where one can help", async () => {
    expect(await readSharedPlan(code.slice(0, -2))).toMatchObject({
      canRetry: false,
      title: "This team link is broken",
    });
    expect(await readSharedPlan("")).toMatchObject({
      canRetry: false,
      title: "No team in this link",
    });

    vi.mocked(fetchPrebuiltData).mockRejectedValue(new Error("offline"));
    expect(await readSharedPlan(code)).toMatchObject({
      canRetry: true,
      title: "The team didn't load",
    });
  });
});

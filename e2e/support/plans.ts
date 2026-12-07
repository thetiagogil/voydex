import { expect, type Page } from "@playwright/test";

import { waitForAction } from "./actions";
import { openSearchBar } from "./filters";

/* Saves a Red / Blue Plan through the Team Planner, named in Save Plan; returns its id. */
export const savePlan = async (page: Page, name: string, members: string[]) => {
  await page.goto("/app/planner?vg=rb");

  /* The list draws in batches as you scroll, so search for each one. */
  const picker = page.getByRole("region", { name: "Pick your Pokémon" });
  await openSearchBar(page);
  const search = picker.getByRole("searchbox");
  for (const member of members) {
    await search.fill(member);
    await picker
      .getByRole("button", { name: new RegExp(`^${member}\\b(?!:)`) })
      .click();
  }
  await search.clear();
  await expect(
    page
      .getByRole("region", { name: "Your team" })
      .getByText(`${members.length} of 6`),
  ).toBeVisible();

  await page.getByRole("button", { name: "Save Plan" }).click();
  const details = page.getByRole("dialog", { name: "Save Plan" });
  await details.getByRole("textbox", { name: "Plan name" }).fill(name);
  /* Written to the device before a test leaves or reloads the page. */
  const saved = waitForAction(page);
  await details.getByRole("button", { name: "Save Plan" }).click();
  await page.waitForURL(/\/app\/plans\/plan\?id=[0-9a-f-]{36}/);
  await saved;

  return new URL(page.url()).searchParams.get("id")!;
};

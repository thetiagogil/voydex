import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getTabPillClassName } from "@/shared/components/choices/tab-pill";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/shared/components/ui/navigation-menu";

import {
  NavigationMenuControlLink,
  NavigationMenuControlTrigger,
} from "./play-tab-control";

/* The classes of the Overview link and the Team trigger, as drawn. */
const renderTabs = (active: boolean) => {
  const markup = renderToStaticMarkup(
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuControlLink active={active} href="/overview">
            Overview
          </NavigationMenuControlLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuControlTrigger active={active}>
            Team
          </NavigationMenuControlTrigger>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>,
  );
  const classesOf = (tag: string, text: string) =>
    (
      new RegExp(`<${tag}[^>]*class="([^"]*)"[^>]*>${text}`).exec(
        markup,
      )?.[1] ?? ""
    )
      .replaceAll("&#x27;", "'")
      .replaceAll("&amp;", "&")
      .split(" ");

  return {
    team: classesOf("button", "Team"),
    tabs: [classesOf("a", "Overview"), classesOf("button", "Team")],
  };
};

describe("a Play's tabs", () => {
  it("are drawn as every page's tabs, the trigger's own height and weight lost", () => {
    for (const active of [true, false]) {
      for (const classes of renderTabs(active).tabs) {
        for (const name of getTabPillClassName(active).split(" ")) {
          expect(classes).toContain(name);
        }
        expect(classes).toContain("h-9");
        expect(classes).not.toContain("h-10");
        expect(classes).not.toContain("font-bold");
      }
    }
  });

  it("keep the tab you are on blue under the pointer and while its menu is open", () => {
    const active = renderTabs(true).team;

    expect(active).toContain("hover:bg-calm");
    expect(active).toContain("data-popup-open:bg-calm");
    expect(active).toContain("hover:text-white");
  });

  it("let a tab you are not on take the hover tint", () => {
    expect(renderTabs(false).team).not.toContain("hover:bg-calm");
  });

  it("move the pick at once, never fading the colours", () => {
    for (const active of [true, false]) {
      for (const classes of renderTabs(active).tabs) {
        expect(classes).toContain("transition-none");
        expect(classes).not.toContain("transition-colors");
      }
    }
  });
});

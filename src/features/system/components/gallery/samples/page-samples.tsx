"use client";

import { useState } from "react";

import { Link } from "@/shared/components/actions/link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SelectControl } from "@/shared/components/fields/select-control";
import { BarLink, BarMenuTrigger } from "@/shared/components/page/bar-link";
import { LoadingSteps } from "@/shared/components/page/loading-steps";
import { LogoLink } from "@/shared/components/page/logo-link";
import { NavigationMenuBar } from "@/shared/components/page/navigation-menu-bar";
import { NavigationMenuOption } from "@/shared/components/page/navigation-menu-option";
import { NavigationMenuOptionsPanel } from "@/shared/components/page/navigation-menu-options-panel";
import {
  InternetNote,
  NeedsInternet,
  needsInternetReason,
} from "@/shared/components/page/needs-internet";
import { PageHeadToolProvider } from "@/shared/components/page/page-head-tool";
import { PageHeader } from "@/shared/components/page/page-header";
import {
  PageTab,
  PageTabMenu,
  PageTabs,
} from "@/shared/components/page/page-tabs";
import { PageTrail } from "@/shared/components/page/page-trail";
import { SectionHead } from "@/shared/components/page/section-head";
import { SideNavLink } from "@/shared/components/page/side-nav-link";
import { StepTrail } from "@/shared/components/page/step-trail";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { Button } from "@/shared/components/ui/button";
import { NavigationMenuItem } from "@/shared/components/ui/navigation-menu";

import { toPieceHref } from "../gallery-address";
import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";
import { pageWindowSamples } from "./page-window-samples";

const column = "flex-col flex-nowrap items-stretch";

const SectionHeadSample = () => (
  <>
    <Specimen
      label="SectionHead"
      note="On the page ground, above a grid"
      ground="ground"
      className="items-stretch"
    >
      <SectionHead
        className="w-full"
        title="Latest moments"
        description="The last things you recorded in this Play."
        more={{ href: "#heads", label: "Open History" }}
      />
    </Specimen>
    <Specimen
      label="SectionHead with an icon, an aside and an action"
      ground="ground"
      className="items-stretch"
    >
      <SectionHead
        className="w-full"
        icon={appIcons.actions.settings}
        title="Team check"
        aside="Read at level 50"
        action={<Button variant="secondary">Edit</Button>}
      />
    </Specimen>
    <Specimen
      label="SectionHead lg"
      note="A section of the front page, over its cards"
      ground="ground"
      className="items-stretch"
    >
      <SectionHead
        className="w-full"
        size="lg"
        title="Install"
        description="Add Voydex to your Home Screen and it opens like any other app, offline too."
      />
    </Specimen>
  </>
);

const PageHeaderSample = () => (
  <>
    <Specimen
      label="h1"
      note="A page's own title, on its band"
      ground="band"
      className={column}
    >
      <PageHeader
        title="Plays"
        description="Every playthrough you keep here."
        action={
          <Button>
            <AppIcon icon={appIcons.actions.create} inline="start" />
            New Play
          </Button>
        }
      />
    </Specimen>
    <Specimen
      label="h2"
      note="Where the page already has its title, such as a Play's settings"
      ground="ground"
      className={column}
    >
      <PageHeader
        headingLevel="h2"
        title="Play settings"
        description="What this Play is and what it keeps track of"
      />
    </Specimen>
  </>
);

const PageHeadToolSample = () => (
  <Specimen
    label="PageHeadTool"
    note="The list hands its filter button to the head, before its action"
    ground="band"
    className={column}
  >
    <PageHeadToolProvider
      tool={
        <Button variant="secondary" size="icon" aria-label="Search">
          <AppIcon icon={appIcons.actions.search} />
        </Button>
      }
    >
      <PageHeader title="My Plans" action={<Button>New Plan</Button>} />
    </PageHeadToolProvider>
  </Specimen>
);

const PageTrailSample = () => {
  const [game, setGame] = useState("sword");
  const games = [
    { label: "Sword", value: "sword" },
    { label: "Scarlet", value: "scarlet" },
  ];

  return (
    <>
      <Specimen label="links back" note="A Codex page" ground="band">
        <PageTrail
          trail={[
            { href: toPieceHref("page-trail"), label: "Games" },
            { href: toPieceHref("page-band"), label: "Sword and Shield" },
            { label: "Galar Pokédex" },
          ]}
        />
      </Specimen>
      <Specimen
        label="ends on a picker"
        note="The Team Planner's game"
        ground="band"
      >
        <PageTrail
          trail={[{ href: toPieceHref("page-trail"), label: "Plans" }]}
          trailEnd={
            <SelectControl
              ariaLabel="Game"
              placeholder="Game"
              variant="trail"
              options={games}
              value={game}
              onValueChange={setGame}
            />
          }
        />
      </Specimen>
    </>
  );
};

const tabHref = toPieceHref("page-tabs");

const PageTabsSample = () => (
  <>
    <Specimen
      label="PageTabs"
      note="Under a page's title, or at the top of a phone's page"
      ground="band"
    >
      <PageTabs
        ariaLabel="Library sections"
        options={[
          { count: 24, href: tabHref, label: "Rules", value: "rules" },
          { count: 6, href: tabHref, label: "Presets", value: "presets" },
          { count: 3, href: tabHref, label: "Tags", value: "tags" },
        ]}
        value="rules"
      />
    </Specimen>
    <Specimen
      label="PageTab and PageTabMenu"
      note="A Play's tabs, some with a menu of their views"
      ground="band"
    >
      <NavigationMenuBar aria-label="Play sections" className="flex-none">
        <NavigationMenuItem>
          <PageTab inMenuBar current href={tabHref}>
            Overview
          </PageTab>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <PageTabMenu current={false}>Team</PageTabMenu>
          <NavigationMenuOptionsPanel>
            <NavigationMenuOption
              active={false}
              description="Manage the team recorded in this Play."
              leading={
                <AppIcon icon={appIcons.views.mainline.team} size="md" />
              }
              render={<Link href={tabHref} />}
              title="Roster"
            />
          </NavigationMenuOptionsPanel>
        </NavigationMenuItem>
      </NavigationMenuBar>
    </Specimen>
  </>
);

const NavigationMenuSample = () => (
  <Specimen
    label="NavigationMenu"
    note="The top bar's sections, a page and a menu"
    ground="bar"
  >
    <NavigationMenuBar aria-label="Sections" className="flex-none">
      <NavigationMenuItem>
        <BarLink current href={toPieceHref("navigation-menu")}>
          Plays
        </BarLink>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <BarMenuTrigger current={false}>Codex</BarMenuTrigger>
        <NavigationMenuOptionsPanel>
          <NavigationMenuOption
            active
            title="Pokémon"
            description="Every species and form"
            leading={<AppIcon icon={appIcons.views.codex.pokemon} size="lg" />}
            render={<a href={toPieceHref("navigation-menu")} />}
          />
          <NavigationMenuOption
            title="Games"
            description="Every main game"
            leading={<AppIcon icon={appIcons.views.codex.games} size="lg" />}
            render={<a href={toPieceHref("navigation-menu")} />}
          />
        </NavigationMenuOptionsPanel>
      </NavigationMenuItem>
    </NavigationMenuBar>
  </Specimen>
);

const BarLinkSample = () => (
  <Specimen label="BarLink" note="The page you are on is the pill" ground="bar">
    <BarLink current={false} href={toPieceHref("bar-link")}>
      Home
    </BarLink>
    <BarLink current href={toPieceHref("bar-link")}>
      Plays
    </BarLink>
    <BarLink current={false} href={toPieceHref("bar-link")}>
      Statistics
    </BarLink>
  </Specimen>
);

const LoadingStepsSample = () => (
  <>
    <Specimen
      label="a long wait"
      note="The figure is how much of the whole wait is behind you"
      ground="ground"
    >
      <LoadingSteps
        title="Opening your Plays"
        step="Downloading Voydex, 2.4 of 5.6 MB"
        percent={43}
        showFigure
        detail="Setting up Voydex on this device. This happens once."
      />
    </Specimen>
    <Specimen
      label="a moment"
      note="Too short to read a figure: the bar alone"
      ground="ground"
    >
      <LoadingSteps
        title="Opening your Plays"
        step="Getting your pages ready"
        percent={60}
      />
    </Specimen>
  </>
);

const NeedsInternetSample = () => (
  <>
    <Specimen
      label="offline"
      note="Switched off, and a hover or a tap says why"
    >
      <ExplanatoryTip
        content={needsInternetReason}
        nativeButton={false}
        trigger={
          <span className="focus-ring inline-flex cursor-help rounded-full" />
        }
      >
        <Button disabled>Back up now</Button>
      </ExplanatoryTip>
    </Specimen>
    <Specimen label="NeedsInternet" note="Live: it follows this browser">
      <NeedsInternet>
        {(offline) => <Button disabled={offline}>Back up now</Button>}
      </NeedsInternet>
    </Specimen>
    <Specimen
      label="InternetNote"
      note="In place of what there is nothing of yet"
    >
      <InternetNote
        offline="This game's moves download the next time you're online."
        online="This game's moves are downloading. They show here once they're in."
      />
    </Specimen>
  </>
);

/* Only the root layout can draw it: a page can't add a script to its head. */
const FirstVisitGuardSample = () => (
  <Specimen
    label="FirstVisitGuard"
    note="In the root layout's head, before the page paints"
  >
    <p className="text-ink-2 copy-note text-center">
      Nothing to see: it keeps a reveal you have seen from playing again.
    </p>
  </Specimen>
);

const LogoLinkSample = () => (
  <Specimen label="LogoLink" note="The top bar's brand" ground="bar">
    <LogoLink
      aria-label="Voydex home"
      href={toPieceHref("logo-link")}
      textClassName="text-white"
    />
    <LogoLink
      aria-label="Voydex home, the mark alone"
      href={toPieceHref("logo-link")}
      showText={false}
    />
  </Specimen>
);

const sideNav = (
  <nav aria-label="Settings sections" className="grid w-52 gap-1">
    {["Details", "Challenge rules", "Tags"].map((name, index) => (
      <SideNavLink
        key={name}
        current={index === 1}
        href={toPieceHref("side-nav-link")}
      >
        {name}
      </SideNavLink>
    ))}
  </nav>
);

/* On white, since the wall's own blue is the selected tint. */
const SideNavLinkCover = () => <Specimen label="Cover">{sideNav}</Specimen>;

const SideNavLinkSample = () => (
  <Specimen label="SideNavLink" note="A Play's settings" ground="ground">
    {sideNav}
  </Specimen>
);

const StepTrailSample = () => {
  const [step, setStep] = useState(2);

  return (
    <Specimen
      label="StepTrail"
      note="New Play: a finished step takes you back"
      ground="band"
    >
      <StepTrail
        current={step}
        labels={["Game", "Trainer", "Details"]}
        onStepChange={setStep}
      />
      {step < 2 ? (
        <Button variant="secondary" onClick={() => setStep(2)}>
          Continue
        </Button>
      ) : null}
    </Specimen>
  );
};

export const pageSamples: GallerySamples = {
  ...pageWindowSamples,
  "bar-link": { Sample: BarLinkSample },
  "first-visit-guard": { Sample: FirstVisitGuardSample },
  "loading-steps": { Sample: LoadingStepsSample },
  "logo-link": { Sample: LogoLinkSample },
  "navigation-menu": { phoneHeight: 480, Sample: NavigationMenuSample },
  "needs-internet": { phoneHeight: 320, Sample: NeedsInternetSample },
  "page-head-tool": { Sample: PageHeadToolSample },
  "page-header": { Sample: PageHeaderSample },
  "page-tabs": { phoneHeight: 480, Sample: PageTabsSample },
  "page-trail": { phoneHeight: 480, Sample: PageTrailSample },
  "section-head": { Sample: SectionHeadSample },
  "side-nav-link": { Cover: SideNavLinkCover, Sample: SideNavLinkSample },
  "step-trail": { Sample: StepTrailSample },
};

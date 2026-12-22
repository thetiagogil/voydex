"use client";

import type { ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { LogoMark } from "@/shared/components/labels/logo-mark";
import { BarLink } from "@/shared/components/page/bar-link";
import {
  BottomTab,
  BottomTabBar,
} from "@/shared/components/page/bottom-tab-bar";
import { DockedBar } from "@/shared/components/page/docked-bar";
import { LoadingBandRoom } from "@/shared/components/page/loading-band-room";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import { PageLoadingState } from "@/shared/components/page/page-loading-state";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import {
  PhoneBarButton,
  PhoneBarLink,
  PhoneBarTitle,
  PhoneBarTitleButton,
  PhoneTitleBar,
} from "@/shared/components/page/phone-title-bar";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Spinner } from "@/shared/components/ui/spinner";

import { toPieceHref } from "../gallery-address";
import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

/* A page's content under a bar or a band, long enough to scroll. */
const PageBelow = ({ rows = 8 }: { rows?: number }) => (
  <div className="page-column grid gap-3 py-4">
    {Array.from({ length: rows }, (_, index) => (
      <Card key={index} size="sm" className="h-24" />
    ))}
  </div>
);

/* A card's picture of a piece at the top or the foot of a page. */
const PageCover = ({
  children,
  foot,
}: {
  children?: ReactNode;
  foot?: ReactNode;
}) => (
  <Specimen label="Cover" className="items-stretch p-0">
    <div className="bg-bg flex h-50 w-full flex-col">
      {children}
      <div className="flex grow flex-col p-4">
        <span className="bg-surface shadow-card grow rounded-lg" />
      </div>
      {foot}
    </div>
  </Specimen>
);

const PageBandCover = () => (
  <PageCover>
    <div className="bg-band rounded-b-2xl px-4 pb-6">
      <PageHeader
        title="Plays"
        description="Every playthrough you keep here."
      />
    </div>
  </PageCover>
);

const PageBandSample = () => (
  <>
    <Specimen label="PageBand">
      <PageBand>
        <PageHeader
          title="Plays"
          description="Every playthrough you keep here."
          action={<Button>New Play</Button>}
        />
      </PageBand>
      <PageBelow rows={2} />
    </Specimen>
    <Specimen label="with a mark">
      <PageBand mark={<LogoMark className="size-full" />}>
        <PageHeader title="Voydex" description="Your Pokémon journeys." />
      </PageBand>
      <PageBelow rows={2} />
    </Specimen>
    <Specimen label="fill">
      <PageBand fill>
        <PageHeader title="Home" description="The band is the whole page." />
      </PageBand>
    </Specimen>
  </>
);

const PageLoadingStateCover = () => (
  <Specimen label="Cover" className="items-stretch p-0">
    <div className="bg-bg flex h-50 w-full flex-col">
      <div className="bg-band h-20 rounded-b-2xl" />
      <div className="grid grow place-items-center">
        <Spinner aria-label="Loading" className="text-progress size-7" />
      </div>
    </div>
  </Specimen>
);

const PageLoadingStateSample = () => (
  <>
    <Specimen label="a whole page">
      <PageLoadingState />
    </Specimen>
    <Specimen label="under a head that stays">
      <PageBand>
        <PageHeader title="Late Journey" />
      </PageBand>
      <PageLoadingState band={false} />
    </Specimen>
  </>
);

const LoadingBandRoomCover = () => (
  <PageCover>
    <div className="bg-band h-20 rounded-b-2xl" />
  </PageCover>
);

const LoadingBandRoomSample = () => (
  <Specimen label="LoadingBandRoom">
    <PageBand>
      <LoadingBandRoom />
    </PageBand>
  </Specimen>
);

const dockLinks = ["Stats", "Moves", "Evolutions"].map((name, index) => (
  <BarLink key={name} current={index === 1} href={toPieceHref("docked-bar")}>
    {name}
  </BarLink>
));

const DockedBarCover = () => (
  <PageCover>
    <div className="bg-band shadow-float flex items-center justify-between gap-3 px-4 py-3">
      <p className="font-display text-17 font-semibold">Corviknight</p>
      <div className="flex gap-2">{dockLinks.slice(0, 2)}</div>
    </div>
  </PageCover>
);

const DockedBarSample = () => (
  <Specimen label="DockedBar">
    <DockedBar
      picture={<LogoMark className="size-9" />}
      scrollPadding="92px"
      title="Corviknight"
      trailing={<div className="flex gap-2">{dockLinks}</div>}
    >
      <PageBand>
        <PageHeader
          title="Corviknight"
          description="Scroll down: the bar docks once this band is gone."
        />
      </PageBand>
    </DockedBar>
    <PageBelow />
  </Specimen>
);

const tabs = [
  { icon: appIcons.views.mainline.plays, label: "Plays" },
  { icon: appIcons.views.mainline.planner, label: "Planner" },
  { icon: appIcons.modules.codex, label: "Codex" },
  { icon: appIcons.product.trainer, label: "You" },
].map(({ icon, label }, index) => (
  <BottomTab
    key={label}
    href={toPieceHref("bottom-tab-bar")}
    icon={<AppIcon icon={icon} size="xl" />}
    isCurrent={index === 0}
    label={label}
  />
));

const BottomTabBarCover = () => (
  <PageCover
    foot={
      <div className="bg-surface border-line grid grid-cols-4 border-t p-1">
        {tabs}
      </div>
    }
  />
);

const BottomTabBarSample = () => (
  <Specimen label="BottomTabBar">
    <PageBelow />
    <BottomTabBar label="Main">{tabs}</BottomTabBar>
  </Specimen>
);

const PhoneTitleBarCover = () => (
  <PageCover>
    <div className="bg-band-deep flex items-center gap-1 px-4 py-2 text-white">
      <PhoneBarLink
        href={toPieceHref("phone-title-bar")}
        icon={appIcons.actions.back}
        label="Back to Plays"
      />
      <span className="grow">
        <PhoneBarTitle>Plays</PhoneBarTitle>
      </span>
      <PhoneBarButton icon={appIcons.actions.create} label="New Play" />
    </div>
  </PageCover>
);

const PhoneTitleBarSample = () => (
  <>
    <Specimen label="a page">
      <PhoneTitleBar
        title={<PhoneBarTitle>Plays</PhoneBarTitle>}
        trailing={
          <PhoneBarButton icon={appIcons.actions.create} label="New Play" />
        }
      />
      <PageBelow />
    </Specimen>
    <Specimen label="with a way back">
      <PhoneTitleBar
        back={{ href: toPieceHref("phone-title-bar"), label: "Back to You" }}
        title={<PhoneBarTitle>Settings</PhoneBarTitle>}
        trailing={
          <>
            <PhoneBarLink
              href={toPieceHref("phone-title-bar")}
              icon={appIcons.actions.search}
              label="Search"
            />
            <PhoneBarButton busy icon={appIcons.actions.save} label="Save" />
          </>
        }
      />
      <PageBelow />
    </Specimen>
    <Specimen label="its title opens the head">
      <PhoneTitleBar
        back={{ href: toPieceHref("phone-title-bar"), label: "Back to Plays" }}
        title={
          <PhoneBarTitleButton aria-expanded={false}>
            <PhoneBarTitle>Late Journey</PhoneBarTitle>
            <AppIcon icon={appIcons.actions.expand} />
          </PhoneBarTitleButton>
        }
      />
      <PageBelow />
    </Specimen>
  </>
);

const pinnedControls = (
  <div className="flex items-center justify-between gap-2">
    <Button variant="secondary">
      <AppIcon icon={appIcons.actions.back} inline="start" />
      All places
    </Button>
    <Button variant="secondary" size="icon" aria-label="Filters">
      <AppIcon icon={appIcons.actions.filter} />
    </Button>
  </div>
);

const PhonePinnedBarCover = () => (
  <PageCover>
    <div className="bg-band-deep h-8" />
    <div className="bg-band px-4 py-2">{pinnedControls}</div>
  </PageCover>
);

const PhonePinnedBarSample = () => (
  <Specimen label="PhonePinnedBar">
    <PhoneTitleBar title={<PhoneBarTitle>Late Journey</PhoneBarTitle>} />
    <div className="page-column">
      <PhonePinnedBar label="Route 1 actions">{pinnedControls}</PhonePinnedBar>
      <div className="grid gap-3 py-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Card key={index} size="sm" className="h-24" />
        ))}
      </div>
    </div>
  </Specimen>
);

/* The page's bars and bands, each in a window of its own. */
export const pageWindowSamples: GallerySamples = {
  "bottom-tab-bar": {
    Cover: BottomTabBarCover,
    framed: "phone",
    phoneHeight: 480,
    Sample: BottomTabBarSample,
  },
  "docked-bar": {
    Cover: DockedBarCover,
    framed: "every-screen",
    phoneHeight: 480,
    Sample: DockedBarSample,
  },
  "loading-band-room": {
    Cover: LoadingBandRoomCover,
    framed: "every-screen",
    phoneHeight: 320,
    Sample: LoadingBandRoomSample,
  },
  "page-band": {
    Cover: PageBandCover,
    framed: "every-screen",
    phoneHeight: 480,
    Sample: PageBandSample,
  },
  "page-loading-state": {
    Cover: PageLoadingStateCover,
    framed: "every-screen",
    phoneHeight: 480,
    Sample: PageLoadingStateSample,
  },
  "phone-pinned-bar": {
    Cover: PhonePinnedBarCover,
    framed: "phone",
    phoneHeight: 480,
    Sample: PhonePinnedBarSample,
  },
  "phone-title-bar": {
    Cover: PhoneTitleBarCover,
    framed: "phone",
    phoneHeight: 480,
    Sample: PhoneTitleBarSample,
  },
};

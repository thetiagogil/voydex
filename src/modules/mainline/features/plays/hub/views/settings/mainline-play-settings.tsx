"use client";

import { useSearchParams } from "next/navigation";

import { tourTarget } from "@/config/tour";
import { appRoutes } from "@/config/routes";
import {
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { BackLink } from "@/shared/components/actions/back-link";
import { PageRow, PageRows } from "@/shared/components/rows/page-rows";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/utils/cn";
import { PageHeader } from "@/shared/components/page/page-header";

import { SettingsSectionNav } from "./components/settings-section-nav";
import { PlaySettingsDangerSection } from "./sections/danger/play-settings-danger-section";
import { PlaySettingsExpansionsSection } from "./sections/expansions/play-settings-expansions-section";
import { PlaySettingsGeneralSection } from "./sections/general/play-settings-general-section";
import { PlaySettingsRulesSection } from "./sections/rules/play-settings-rules-section";
import { PlaySettingsTagsSection } from "./sections/tags/play-settings-tags-section";
import { PlaySettingsTrackingSection } from "./sections/tracking/play-settings-tracking-section";
import type { MainlinePlaySettingsData } from "./types";

type PlaySettingsSection = {
  /* What it holds, or its answer, on its row on a phone. */
  description: string;
  icon: AppIconComponent;
  key: string;
  label: string;
};

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const getTrackingLine = (data: MainlinePlaySettingsData) => {
  const kept = [
    data.tracking.story ? "Story" : null,
    data.tracking.pokedexMode === "caught_and_seen"
      ? "Pokédex, caught and seen"
      : "Pokédex, caught",
    data.hasCollectibles && data.tracking.collectibles ? "Collectibles" : null,
  ].filter(Boolean);

  return kept.join(", ");
};

/* The cards in order, each a page of its own on a phone (`?section=`). */
const getSections = (data: MainlinePlaySettingsData): PlaySettingsSection[] => [
  {
    description: "Name, trainer, start, playtime and status",
    icon: appIcons.product.details,
    key: "general",
    label: "General",
  },
  ...(data.expansions.length
    ? [
        {
          description: `${data.selectedExpansionIds.length} of ${data.expansions.length} on`,
          icon: appIcons.product.journey,
          key: "expansions",
          label: "Expansions",
        },
      ]
    : []),
  {
    description: getTrackingLine(data),
    icon: appIcons.product.milestone,
    key: "tracking",
    label: "Tracking",
  },
  {
    description: data.selectedRules.length
      ? plural(data.selectedRules.length, "rule", "rules")
      : "No rules yet",
    icon: appIcons.product.rule,
    key: "rules",
    label: "Challenge rules",
  },
  {
    description: data.selectedTagIds.length
      ? plural(data.selectedTagIds.length, "tag", "tags")
      : "No tags yet",
    icon: appIcons.product.tag,
    key: "tags",
    label: "Tags",
  },
  {
    description: data.isArchived
      ? "Restore or delete this Play"
      : "Archive or delete this Play",
    icon: appIcons.product.archived,
    key: "archive",
    label: "Archive or delete",
  },
];

/*
 * Play settings (v3 `settings`): a quiet form in its cards (Expansions
 * only for a game with DLC), with a side
 * list of them on wide screens. Each card saves on its own from the footer
 * that appears once it has unsaved changes. A phone lists the cards as rows
 * and opens each as a page of its own (`?section=`), with the way back to
 * the list on the band.
 */
export const MainlinePlaySettings = ({
  data,
  playId,
}: {
  data: MainlinePlaySettingsData;
  playId: string;
}) => {
  const sections = getSections(data);
  const requested = useSearchParams().get("section");
  const section =
    sections.find((candidate) => candidate.key === requested)?.key ?? null;
  /*
   * On a phone, only the open card shows; from 768px every one does. Each
   * wrapper is a grid item, so it keeps the column's width (`min-w-0`)
   * instead of growing to its widest control.
   */
  const onPhone = (key: string) =>
    cn("min-w-0", section !== key && "max-md:hidden");
  const isPhone = useIsMobile();

  return (
    <div className="grid min-w-0 gap-6">
      {section && isPhone ? (
        <PhonePinnedBar joined label="Play settings">
          <div className="flex min-h-11 min-w-0 items-center">
            <BackLink
              href={appRoutes.mainlinePlaySettings(playId)}
              label="Play settings"
            />
          </div>
        </PhonePinnedBar>
      ) : null}
      <PageHeader
        headingLevel="h2"
        title="Play settings"
        quietOnPhones
        description="What this Play is and what it keeps track of"
        className={cn("pt-0 sm:pt-0", section && "max-md:sr-only")}
      />
      {section ? null : (
        <PageRows label="Play settings sections" className="md:hidden">
          {sections.map((row) => (
            <PageRow
              key={row.key}
              href={appRoutes.mainlinePlaySettings(playId, row.key)}
              icon={row.icon}
              title={row.label}
              description={row.description}
              /* A phone's list is as tall as the screen: its first row stands for it. */
              {...(row.key === "general" ? tourTarget("play-settings") : null)}
            />
          ))}
        </PageRows>
      )}
      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8">
        <SettingsSectionNav
          sections={sections.map((row) => ({
            href: `#${row.key}`,
            label: row.label,
          }))}
        />
        <div className="grid min-w-0 gap-6 [&>div>section]:scroll-mt-[calc(var(--play-dock-offset,0px)+1rem)]">
          {/* A tablet has no list of the sections: the first stands for them. */}
          <div className={onPhone("general")} {...tourTarget("play-settings")}>
            <PlaySettingsGeneralSection
              key={`general:${JSON.stringify(data.general)}`}
              data={data}
              playId={playId}
            />
          </div>
          {data.expansions.length ? (
            <div className={onPhone("expansions")}>
              <PlaySettingsExpansionsSection
                key={`expansions:${data.selectedExpansionIds.join()}`}
                data={data}
                playId={playId}
              />
            </div>
          ) : null}
          <div className={onPhone("tracking")}>
            <PlaySettingsTrackingSection
              key={`tracking:${JSON.stringify(data.tracking)}`}
              data={data}
              playId={playId}
            />
          </div>
          <div className={onPhone("rules")}>
            <PlaySettingsRulesSection
              key={`rules:${JSON.stringify(data.selectedRules)}`}
              data={data}
              playId={playId}
            />
          </div>
          <div className={onPhone("tags")}>
            <PlaySettingsTagsSection
              key={`tags:${data.selectedTagIds.join()}`}
              data={data}
              playId={playId}
            />
          </div>
          <div className={onPhone("archive")}>
            <PlaySettingsDangerSection
              isArchived={data.isArchived}
              playId={playId}
              playName={data.general.name}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

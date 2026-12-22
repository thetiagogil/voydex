"use client";

import { useState, type ReactNode } from "react";
import { Link } from "@/shared/components/actions/link";

import { appRoutes } from "@/config/routes";
import type { MainlinePlayShellData } from "@/modules/mainline/features/plays/hub/types";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { formatPlayDate } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { TagLabel } from "@/shared/components/labels/tag-label";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { StatTile } from "@/shared/components/surfaces/stat-tile";
import { TipNamed } from "@/shared/components/tips/tip-parts";

/*
 * Rules and tags as small chips, so a long list wraps instead of piling up.
 * A chip with more to say opens it from its name: what the rule asks, or
 * what it reads for this Play now (Level caps' cap).
 */
const PlayDetailChips = ({
  items,
  label,
}: {
  items: { id: string; name: string; tip?: ReactNode }[];
  label: string;
}) => (
  <ul aria-label={label} className="flex flex-wrap gap-2">
    {items.map((item) => (
      <li key={item.id}>
        <TagLabel>
          {item.tip ? (
            <ExplanatoryTip
              content={<TipNamed name={item.name}>{item.tip}</TipNamed>}
            >
              {item.name}
            </ExplanatoryTip>
          ) : (
            item.name
          )}
        </TagLabel>
      </li>
    ))}
  </ul>
);

/*
 * What a Play records but its head has no room for: when it started (and
 * when it last changed, under it) as a figure under its label, then its rules and tags. The
 * head already says its playtime, status and trainer. A list with nothing in
 * it is left out.
 */
const PlayDetailsBody = ({ data }: { data: MainlinePlayShellData }) => (
  <div className="grid gap-4">
    <StatTile
      label="Started on"
      labelFirst
      value={formatPlayDate(data.play.started_on, "Not recorded")}
    >
      Last updated{" "}
      <PlayMomentTime
        value={data.play.updated_at}
        format="date"
        fallback="not recorded"
      />
    </StatTile>
    {data.rules.length ? (
      <SheetSection heading="label" title="Rules">
        <PlayDetailChips
          label="Rules"
          items={data.rules.map((rule) => ({
            id: rule.id,
            name: rule.label,
            tip: data.ruleNotes[rule.id] ?? rule.description,
          }))}
        />
      </SheetSection>
    ) : null}
    {data.tags?.length ? (
      <SheetSection heading="label" title="Tags">
        <PlayDetailChips
          label="Tags"
          items={data.tags.map((tag, index) => ({
            id: `${index}:${tag}`,
            name: tag,
          }))}
        />
      </SheetSection>
    ) : null}
  </div>
);

/* The way on to the Play's settings, the width of the facts above it. */
const PlaySettingsLink = ({
  onNavigate,
  playId,
}: {
  onNavigate: () => void;
  playId: string;
}) => (
  <div className="mt-4">
    <Button
      variant="secondary"
      className="w-full"
      nativeButton={false}
      render={
        <Link
          href={appRoutes.mainlinePlaySettings(playId)}
          onClick={onNavigate}
        />
      }
    >
      <AppIcon icon={appIcons.actions.settings} inline="start" />
      Play settings
    </Button>
  </div>
);

/*
 * The header's Play details button (v3 `.ph-aside`): a flyout under it on
 * wide screens, a bottom sheet on phones, where it shrinks to a round "i" in
 * the header's corner.
 */
export const MainlinePlayDetails = ({
  data,
}: {
  data: MainlinePlayShellData;
}) => {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const settingsLink = data.play.play_id ? (
    <PlaySettingsLink
      onNavigate={() => setIsOpen(false)}
      playId={data.play.play_id}
    />
  ) : null;
  const trigger = (
    <Button
      type="button"
      variant="secondary"
      size={isMobile ? "icon" : "default"}
      aria-label="Play details"
    >
      {isMobile ? (
        <AppIcon icon={appIcons.status.info} />
      ) : (
        <>
          Play details
          <AppIcon icon={appIcons.actions.expand} inline="end" />
        </>
      )}
    </Button>
  );

  if (isMobile) {
    return (
      <OverlaySheet
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Play details"
        trigger={trigger}
      >
        <PlayDetailsBody data={data} />
        {settingsLink}
      </OverlaySheet>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={trigger} />
      <PopoverContent align="end" sideOffset={8} className="w-80 p-4">
        <PopoverTitle className="sr-only">Play details</PopoverTitle>
        <PlayDetailsBody data={data} />
        {settingsLink}
      </PopoverContent>
    </Popover>
  );
};

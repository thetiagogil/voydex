"use client";

import { appRoutes } from "@/config/routes";
import type { PlannerVersionGroupOption } from "@/modules/mainline/public-simulator-sources";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { SelectControl } from "@/shared/components/fields/select-control";
import { appIcons } from "@/shared/components/labels/app-icon";
import { PageHeader } from "@/shared/components/page/page-header";
import { PageTrail } from "@/shared/components/page/page-trail";
import {
  PhoneBarButton,
  PhoneBarTools,
} from "@/shared/components/page/phone-title-bar";
import { Button } from "@/shared/components/ui/button";

/*
 * The head of the Simulator's band: the path back, the title with the
 * saved setups and Save (both move to the red bar on a phone), then the
 * game as a control of its own, since everything on the page follows it.
 */
export const SimulatorTopSection = ({
  canSave,
  onGameChange,
  onSave,
  onShowSaved,
  savedCount,
  versionGameSlug,
  versionGroups,
}: {
  canSave: boolean;
  onGameChange: (versionGameSlug: string) => void;
  onSave: () => void;
  onShowSaved: () => void;
  savedCount: number;
  versionGameSlug: string;
  versionGroups: PlannerVersionGroupOption[];
}) => {
  const options = versionGroups.flatMap((group) =>
    group.games.map((game) => ({
      description: `Gen ${group.generationNumeral}`,
      icon: <GameOptionCover gameName={game.name} gameSlug={game.slug} />,
      label: getGameShortName(game.name),
      value: game.slug,
    })),
  );
  const savedLabel = savedCount
    ? `Saved setups (${savedCount})`
    : "Saved setups";

  return (
    <div className="flex flex-col gap-1">
      <PageTrail
        trail={[{ href: appRoutes.mainlinePlans, label: "Planner" }]}
      />
      <PageHeader
        title="Simulator"
        quietOnPhones
        description="Put any two teams from one game against each other and see who wins"
        action={
          <div className="flex flex-wrap gap-2 max-md:hidden">
            <Button type="button" variant="secondary" onClick={onShowSaved}>
              {savedLabel}
            </Button>
            <Button type="button" disabled={!canSave} onClick={onSave}>
              Save setup
            </Button>
          </div>
        }
      />
      <SelectControl
        ariaLabel="Game"
        className="mt-2 w-full sm:w-72"
        options={options}
        placeholder="Game"
        prefix="Game"
        searchPlaceholder="Search games"
        value={versionGameSlug}
        onValueChange={(slug) => {
          if (slug !== versionGameSlug) onGameChange(slug);
        }}
      />
      <PhoneBarTools>
        <PhoneBarButton
          label={savedLabel}
          icon={appIcons.views.mainline.library}
          onClick={onShowSaved}
        />
        <PhoneBarButton
          label="Save setup"
          icon={appIcons.actions.save}
          disabled={!canSave}
          onClick={onSave}
        />
      </PhoneBarTools>
    </div>
  );
};

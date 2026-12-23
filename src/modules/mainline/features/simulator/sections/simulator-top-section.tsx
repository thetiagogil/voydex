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
 * The head of the Simulator's band, as the Team Planner's: the path back
 * with the game as a picker, then the title and Save, which moves to the
 * red bar on a phone.
 */
export const SimulatorTopSection = ({
  canSave,
  onGameChange,
  onSave,
  versionGameSlug,
  versionGroups,
}: {
  canSave: boolean;
  onGameChange: (versionGameSlug: string) => void;
  onSave: () => void;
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
  const gameLabel =
    options.find((option) => option.value === versionGameSlug)?.label ?? "Game";

  return (
    <div className="flex flex-col gap-1">
      <PageTrail
        trail={[{ href: appRoutes.mainlinePlans, label: "Planner" }]}
        trailEnd={
          <SelectControl
            ariaLabel={`Game: ${gameLabel}`}
            options={options}
            placeholder={gameLabel}
            searchPlaceholder="Search games"
            triggerContent={<span className="truncate">{gameLabel}</span>}
            value={versionGameSlug}
            variant="trail"
            onValueChange={(slug) => {
              if (slug !== versionGameSlug) onGameChange(slug);
            }}
          />
        }
      />
      <PageHeader
        title="Simulator"
        quietOnPhones
        description="Put any two teams from one game against each other and see who wins"
        action={
          <Button
            type="button"
            className="max-md:hidden"
            disabled={!canSave}
            onClick={onSave}
          >
            Save setup
          </Button>
        }
      />
      <PhoneBarTools>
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

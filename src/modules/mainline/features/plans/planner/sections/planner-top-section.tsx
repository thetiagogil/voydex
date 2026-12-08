"use client";

import { gameDownloadReason } from "@/platform/local-db/game-downloads";
import { NeedsInternet } from "@/shared/components/needs-internet";

import {
  PlanActionsMenu,
  type PlanActionsPlan,
} from "@/modules/mainline/features/plans/components/plan-actions-menu";
import type {
  PlannerGame,
  PlannerVersionGroup,
  PlannerVersionGroupOption,
} from "@/modules/mainline/features/plans/types";
import { untitledPlanName } from "@/modules/mainline/features/plans/planner/utils/plan-save-input";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/select-control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { selectTriggerVariants } from "@/shared/components/ui/select";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";
import { IconTip } from "@/shared/components/icon-tip";

/* A version's option is its game's slug after the group's: "rb:red". */
const gameOptionSeparator = ":";

const toGameOptionValue = (groupSlug: string, versionGameSlug?: string) =>
  versionGameSlug
    ? `${groupSlug}${gameOptionSeparator}${versionGameSlug}`
    : groupSlug;

/*
 * A game in the picker, for both its versions, then one step in under it
 * each version alone ("Red only"): a Plan for one version counts its
 * exclusives, and the other's need a trade.
 */
const toGameOptions = (
  group: PlannerVersionGroupOption,
): SelectControlOption[] => [
  {
    description: `Gen ${group.generationNumeral}`,
    icon: group.games[0] ? (
      <GameOptionCover gameName={group.name} gameSlug={group.games[0].slug} />
    ) : undefined,
    label: group.name,
    value: group.slug,
  },
  ...(group.games.length > 1
    ? group.games.map((game) => ({
        icon: <GameOptionCover gameName={game.name} gameSlug={game.slug} />,
        indent: true,
        label: `${getGameShortName(game.name)} only`,
        value: toGameOptionValue(group.slug, game.slug),
      }))
    : []),
];

type PlannerTopSectionProps = {
  /* False while the Plan is locked: an edit asks to unlock it first. */
  canEdit: boolean;
  /* Whether Archive can run now: unsaved changes are saved or undone first. */
  canArchive: boolean;
  canSave: boolean;
  /* The game isn't on the device yet: a save downloads it, online only. */
  saveNeedsDownload: boolean;
  isSaved: boolean;
  isSaving: boolean;
  /* A game switch being checked or opening: the picker shows it's working. */
  isSwitching: boolean;
  /* Why the game can't change, such as Plays following the Plan. */
  gameFixedReason?: string;
  /* The names of the expansions the Plan includes. */
  includedExpansions: string[];
  /* An edit on a locked Plan: ask to unlock, then carry on with `resume`. */
  onLockedEdit: (resume: () => void) => void;
  name: string;
  /* Opens the saved Plan's Rename. */
  onRename: () => void;
  onSave: () => void;
  onShare: () => void;
  /* The game picker's pick: a game, and the one version it is for or null for both. */
  onGameChange: (slug: string, versionGameSlug: string | null) => void;
  /* A saved Plan, for its actions menu (Rename, Archive, Delete). */
  savedPlan: PlanActionsPlan | null;
  /* A page hosts the Planner (the Codex), which has its own heading. */
  embedded: boolean;
  /* The version the Plan is for; null when it is for either. */
  versionGame: PlannerGame | null;
  versionGroup: PlannerVersionGroup;
  versionGroups: PlannerVersionGroupOption[];
};

/*
 * The head of the Planner's band (v3 `.pl-top`): a saved Plan's name on its
 * own line (tap to rename), then one row with the version group it is for (its
 * covers; a menu of every base group; the expansions it includes under its
 * name), and the page's main button, Save, and the "⋯" (Share,
 * and for a saved Plan See Plays, Rename, Archive, Delete) at the end. A
 * new Plan has no name yet: Save Plan asks for it.
 */
export const PlannerTopSection = ({
  canArchive,
  canEdit,
  gameFixedReason,
  includedExpansions,
  onLockedEdit,
  canSave,
  saveNeedsDownload,
  isSaved,
  isSaving,
  isSwitching,
  name,
  onRename,
  onSave,
  onShare,
  onGameChange,
  savedPlan,
  embedded,
  versionGame,
  versionGroup,
  versionGroups,
}: PlannerTopSectionProps) => {
  const pickedName = versionGame ? versionGame.shortName : versionGroup.name;
  /* The dialog that hosts the Planner already has the page's heading. */
  const HeadingTag = embedded ? "p" : "h1";
  /* A Plan for one version puts it in front, the other greyed behind. */
  const frontGame = versionGame ?? versionGroup.games[0];
  const backGame = versionGroup.games.find((game) => game !== frontGame);
  const gameCard = (
    <>
      <span aria-hidden className="flex shrink-0 items-center pl-1">
        {[frontGame, backGame].map((game, index) =>
          game ? (
            <GameCover
              key={game.slug}
              alt=""
              coverImageUrl={getGameCoverImageUrlBySlug(game.slug)}
              eager
              gameName={game.name}
              gameSlug={game.slug}
              size="dock"
              className={cn(
                index === 1 && "-ml-3",
                index === 1 && versionGame && "opacity-55 grayscale",
              )}
            />
          ) : null,
        )}
      </span>
      <span className="min-w-0">
        <span className="text-ink-2 copy-mark block">
          Gen {versionGroup.generationNumeral}
        </span>
        <b className="text-ink copy-strong block">
          {versionGame ? versionGame.shortName : versionGroup.name}
        </b>
        {/* The expansions the Plan includes, so it's clear where they count. */}
        {includedExpansions.length ? (
          <span className="text-ink-2 copy-mark block">
            + {includedExpansions.join(", ")}
          </span>
        ) : null}
      </span>
      {/* The whole card waits while a switch is checked and opens. */}
      {isSwitching ? (
        <span
          role="status"
          className="bg-surface/80 absolute inset-0 grid place-items-center rounded-[inherit]"
        >
          <Spinner aria-hidden className="text-progress size-7" />
          <span className="sr-only">Switching game</span>
        </span>
      ) : null}
    </>
  );

  return (
    <div className="flex flex-col gap-4 pt-4 sm:pt-7">
      <div className="flex min-w-0 flex-col gap-1.5">
        {savedPlan ? (
          <h1 className="min-w-0">
            <button
              type="button"
              onClick={onRename}
              className="group/title title-page focus-ring inline-flex max-w-full items-center gap-2 rounded-xs text-left"
            >
              <span className="descender-room line-clamp-2 text-balance wrap-anywhere">
                {name.trim() || untitledPlanName}
              </span>
              <AppIcon
                icon={appIcons.actions.edit}
                size="lg"
                className="text-ink-tint group-hover/title:text-ink shrink-0 transition-opacity group-focus-visible/title:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/title:opacity-100"
              />
              <span className="sr-only">Rename</span>
            </button>
          </h1>
        ) : (
          /* A new Plan gets its name when it's saved. */
          <HeadingTag className="sr-only">New Plan</HeadingTag>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {gameFixedReason && versionGroup.games.length < 2 ? (
          /*
           * While Plays follow the Plan its game stays; with one version
           * there is nothing else to pick, so the card only reads.
           */
          <IconTip
            label={gameFixedReason}
            trigger={
              <div
                className={cn(
                  selectTriggerVariants({ variant: "card" }),
                  "relative",
                )}
              >
                {gameCard}
              </div>
            }
          />
        ) : (
          <SelectControl
            ariaLabel={`Game: ${pickedName}`}
            className={cn("relative", isSwitching && "pointer-events-none")}
            searchPlaceholder="Search games"
            placeholder={pickedName}
            value={toGameOptionValue(versionGroup.slug, versionGame?.slug)}
            onValueChange={(value) => {
              const [slug, versionGameSlug] = value.split(gameOptionSeparator);
              onGameChange(slug, versionGameSlug ?? null);
            }}
            options={
              gameFixedReason
                ? /* Plays follow it: only its versions, under why. */
                  versionGroups
                    .filter((group) => group.slug === versionGroup.slug)
                    .flatMap(toGameOptions)
                    .map((option) => ({ ...option, group: gameFixedReason }))
                : versionGroups.flatMap(toGameOptions)
            }
            variant="card"
            triggerContent={gameCard}
          />
        )}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {canEdit ? (
            <NeedsInternet
              needed={saveNeedsDownload}
              reason={gameDownloadReason}
            >
              {(offline) => (
                <Button
                  type="button"
                  disabled={!canSave || isSaving || offline}
                  onClick={onSave}
                >
                  {isSaving ? <Spinner data-icon="inline-start" /> : null}
                  {isSaved ? "Save changes" : "Save Plan"}
                </Button>
              )}
            </NeedsInternet>
          ) : (
            /* Locked, Save's place unlocks the Plan first. */
            <Button type="button" onClick={() => onLockedEdit(() => {})}>
              <AppIcon icon={appIcons.actions.unlock} inline="start" />
              Unlock to edit
            </Button>
          )}
          {savedPlan ? (
            <PlanActionsMenu
              placement="planner"
              plan={savedPlan}
              onRename={onRename}
              onShare={onShare}
              archiveBlockedReason={
                canArchive ? undefined : "Save or undo your changes first"
              }
            />
          ) : (
            /* A Plan not saved yet has only Share behind its "⋯". */
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label="More actions"
                  />
                }
              >
                <AppIcon icon={appIcons.actions.more} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-auto min-w-52">
                <DropdownMenuItem onClick={onShare}>
                  <AppIcon icon={appIcons.actions.share} />
                  Share
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
};

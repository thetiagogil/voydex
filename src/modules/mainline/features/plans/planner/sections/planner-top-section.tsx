"use client";

import { gameDownloadReason } from "@/platform/local-db/game-downloads";
import { NeedsInternet } from "@/shared/components/needs-internet";

import { appRoutes } from "@/config/routes";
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
import { GameCoverPair } from "@/modules/reference/features/games/components/game-cover-pair";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { getVersionGroupShortName } from "@/modules/reference/features/games/utils/game-display";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { IconTip } from "@/shared/components/icon-tip";
import {
  PageTrail,
  pageTrailPickerTriggerClassName,
} from "@/shared/components/page-trail";
import {
  PhoneBarTools,
  phoneBarButtonClassName,
} from "@/shared/components/phone-title-bar";
import { SelectControl } from "@/shared/components/select-control";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

/* The version step's value for a Plan that is for both versions. */
const bothVersions = "both";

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
  /* An edit on a locked Plan: ask to unlock, then carry on with `resume`. */
  onLockedEdit: (resume: () => void) => void;
  name: string;
  /* Opens the saved Plan's Rename. */
  onRename: () => void;
  onSave: () => void;
  onShare: () => void;
  /* A pick in the path: a game, and the one version it is for or null for both. */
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
 * The head of the Planner's band, as a page a level down: the path back
 * ("Plans / Red and Blue", the game a picker, as a Codex game page's path
 * is), then the Plan's name (tap to rename) with the version, its "⋯" and
 * Save at the row's end, the main action last, as New Plan sits on Plans. On a phone Save moves to the red bar, where Plans
 * has its "+". A new Plan has no name yet: Save Plan asks for it.
 */
export const PlannerTopSection = ({
  canArchive,
  canEdit,
  gameFixedReason,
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
  /* The dialog that hosts the Planner already has the page's heading. */
  const HeadingTag = embedded ? "p" : "h1";
  const saveLabel = isSaved ? "Save changes" : "Save Plan";
  /* "Red and Blue": in a path a slash divides the steps. */
  const gameLabel = getVersionGroupShortName(versionGroup.name);

  /*
   * The game: every game a Plan can be for, each once, on its cover, in
   * full ink as the path's end. A switch shows nothing here: the page stays
   * until the new game's Planner replaces it.
   */
  const gameStep = gameFixedReason ? (
    /* While Plays follow the Plan its game stays; the step only reads. */
    <IconTip
      label={gameFixedReason}
      trigger={
        <span tabIndex={0} className="text-ink focus-ring rounded-xs px-1">
          {gameLabel}
        </span>
      }
    />
  ) : (
    <SelectControl
      ariaLabel={`Game: ${gameLabel}`}
      className={cn(
        pageTrailPickerTriggerClassName,
        "text-ink",
        isSwitching && "pointer-events-none",
      )}
      options={versionGroups.map((group) => ({
        description: `Gen ${group.generationNumeral}`,
        icon: group.games[0] ? (
          <GameOptionCover
            gameName={group.name}
            gameSlug={group.games[0].slug}
          />
        ) : undefined,
        label: getVersionGroupShortName(group.name),
        value: group.slug,
      }))}
      placeholder={gameLabel}
      searchPlaceholder="Search games"
      triggerContent={<span className="truncate">{gameLabel}</span>}
      value={versionGroup.slug}
      variant="ghost"
      onValueChange={(slug) => {
        if (slug !== versionGroup.slug) {
          onGameChange(slug, null);
        }
      }}
    />
  );

  /*
   * The version, for a game with two: a setting of the Plan, not a place, so
   * it sits by the title, not in the path. Its two covers stacked, as the
   * Plan's row on Plans shows them: both lit for both versions (the
   * default), or one in front and the other greyed for one alone, whose
   * exclusives then need nothing and the other's need a trade.
   */
  const versionLabel = versionGame
    ? `${versionGame.shortName} only`
    : "Both versions";
  const [firstGame, secondGame] = versionGroup.games;
  const frontGame = versionGame ?? firstGame;
  const backGame = versionGroup.games.find((game) => game !== frontGame);
  const versionPicker =
    firstGame && secondGame && frontGame && backGame ? (
      <SelectControl
        ariaLabel={`Version: ${versionLabel}`}
        className="gap-1.5 pr-2.5 pl-3"
        size="sm"
        options={[
          {
            icon: (
              <GameCoverPair
                backSlug={secondGame.slug}
                frontSlug={firstGame.slug}
                gameName={versionGroup.name}
                size="option"
              />
            ),
            label: "Both versions",
            value: bothVersions,
          },
          ...versionGroup.games.map((game) => ({
            icon: <GameOptionCover gameName={game.name} gameSlug={game.slug} />,
            label: `${game.shortName} only`,
            value: game.slug,
          })),
        ]}
        placeholder={versionLabel}
        triggerContent={
          <GameCoverPair
            backDimmed={Boolean(versionGame)}
            backSlug={backGame.slug}
            frontSlug={frontGame.slug}
            gameName={versionGroup.name}
            size="chip"
          />
        }
        value={versionGame?.slug ?? bothVersions}
        variant="ghost"
        onValueChange={(slug) =>
          onGameChange(versionGroup.slug, slug === bothVersions ? null : slug)
        }
      />
    ) : null;

  const unlock = () => onLockedEdit(() => {});

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <PageTrail
        trail={
          embedded ? [] : [{ href: appRoutes.mainlinePlans, label: "Plans" }]
        }
        trailEnd={gameStep}
      />
      <div className="flex min-w-0 items-center justify-between gap-4">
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
          <HeadingTag className="title-page min-w-0">New Plan</HeadingTag>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {versionPicker}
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
          {/* The main action ends the row; on a phone it's on the red bar. */}
          <div className={cn(!embedded && "max-md:hidden")}>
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
                    {saveLabel}
                  </Button>
                )}
              </NeedsInternet>
            ) : (
              /* Locked, Save's place unlocks the Plan first. */
              <Button type="button" onClick={unlock}>
                <AppIcon icon={appIcons.actions.unlock} inline="start" />
                Unlock to edit
              </Button>
            )}
          </div>
        </div>
      </div>
      {embedded ? null : (
        <PhoneBarTools>
          {canEdit ? (
            <NeedsInternet
              needed={saveNeedsDownload}
              reason={gameDownloadReason}
            >
              {(offline) => (
                <button
                  type="button"
                  aria-label={saveLabel}
                  disabled={!canSave || isSaving || offline}
                  onClick={onSave}
                  className={cn(phoneBarButtonClassName, "disabled:opacity-50")}
                >
                  {isSaving ? (
                    <Spinner className="size-5" />
                  ) : (
                    <AppIcon icon={appIcons.actions.save} size="lg" />
                  )}
                </button>
              )}
            </NeedsInternet>
          ) : (
            <button
              type="button"
              aria-label="Unlock to edit"
              onClick={unlock}
              className={phoneBarButtonClassName}
            >
              <AppIcon icon={appIcons.actions.unlock} size="lg" />
            </button>
          )}
        </PhoneBarTools>
      )}
    </div>
  );
};

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { TRAINER_NAME_MAX_LENGTH } from "@/config/trainer-name";
import { defaultPlayTracking, type PlayTracking } from "@/config/play-tracking";
import { getGameDataPercent } from "@/platform/local-db/game-data";
import {
  gameDownloadReason,
  readGameOnDevice,
  useGameDownload,
} from "@/platform/local-db/game-downloads";
import { useLocalRead } from "@/platform/local-db/local-db-context";
import { NeedsInternet } from "@/shared/components/needs-internet";
import { useStartPlay } from "@/modules/mainline/features/plays/shared/client/use-start-play";
import { NewPlayExpansions } from "@/modules/mainline/features/plays/new/components/new-play-expansions";
import { NewPlayRules } from "@/modules/mainline/features/plays/new/components/new-play-rules";
import { NewPlayTracking } from "@/modules/mainline/features/plays/new/components/new-play-tracking";
import { PickLabel } from "@/modules/mainline/features/plays/shared/components/partner-figure";
import { PartnerCast } from "@/modules/mainline/features/plays/shared/components/partner-cast";
import type { NewPlayWizardData } from "@/modules/mainline/features/plays/new/types";
import { defaultPlayName } from "@/modules/mainline/features/plays/shared/utils/new-play-input";
import {
  clearMissingRuleTypes,
  getRuleSelectionError,
  type PlayRuleSelection,
} from "@/modules/mainline/shared/data/challenge-rule-options";
import { getGameTypes } from "@/modules/reference/features/games/domain/game-types";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import { hasGameCollectibles } from "@/modules/reference/features/games/data/game-collectibles";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { StepNumber } from "@/shared/components/step-number";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { FieldLabel } from "@/shared/components/ui/field";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";
import { getScrollBehavior } from "@/shared/utils/motion";

type NewPlayWizardProps = {
  data: NewPlayWizardData;
  /* Close and Cancel: New Play is a dialog over the page (v3 `npxopen`). */
  onClose: () => void;
};

type Step = 1 | 2 | 3;

/*
 * The overlays' one close button, in the same corner, over the band. It
 * belongs to the card, not the band, so it stays put while a phone scrolls.
 */
const NewPlayClose = ({ onClose }: { onClose: () => void }) => (
  <Button
    type="button"
    size="icon"
    variant="secondary"
    aria-label="Close New Play"
    onClick={onClose}
    className="absolute top-4 right-4 z-8"
  >
    <AppIcon icon={appIcons.actions.close} />
  </Button>
);

/*
 * The head of New Play, on the band's colour with no scenery: the steps,
 * the title and (on step 1) the game shelf, then who stands for the pick in
 * a row at its foot: a game's first partners, or the game and the partner.
 */
const NewPlayStage = ({
  cast,
  castClassName,
  children,
  fill = false,
}: {
  cast?: ReactNode;
  /* The row's least height, so the window doesn't jump between steps. */
  castClassName?: string;
  children: ReactNode;
  /*
   * On a phone New Play is the whole screen: a step that asks one thing and
   * has no fields gives the band all of it, down to the buttons.
   */
  fill?: boolean;
}) => (
  <div
    className={cn(
      "bg-band relative isolate flex flex-col",
      fill && "max-sm:grow",
    )}
  >
    {children}
    <div className={cn("flex items-end justify-center pb-4", castClassName)}>
      {cast}
    </div>
  </div>
);

/*
 * New Play's card: the whole screen on a phone, where its buttons stay at
 * the foot and what is above them scrolls.
 */
const cardClassName =
  "bg-surface relative mx-auto flex w-full max-w-220 flex-col overflow-hidden rounded-2xl max-sm:h-dvh max-sm:rounded-none";
/* What scrolls on a phone: the band and the fields, over the buttons. */
const bodyClassName = "flex min-h-0 flex-1 flex-col max-sm:overflow-y-auto";
/* The buttons, on a phone over the Home indicator, sharing the row. */
const footButtonClassName = "max-sm:flex-1";
const footClassName =
  "border-line flex shrink-0 flex-wrap items-center gap-3 border-t px-5 py-4 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:px-8";

const stepLabels: Record<Step, string> = { 1: "Game", 2: "Partner", 3: "Name" };

/* v3 `.npx-steps`: where you are; finished steps take you back. */
const NewPlaySteps = ({
  onStepChange,
  step,
}: {
  onStepChange: (step: Step) => void;
  step: Step;
}) => (
  <ol
    aria-label="Steps"
    className="relative z-7 flex items-center justify-center gap-1.5 px-14 pt-4"
  >
    {([1, 2, 3] as const).map((number) => {
      const isDone = number < step;
      const isCurrent = number === step;

      return (
        <li key={number} className="flex items-center gap-1.5">
          {number > 1 ? (
            <span
              aria-hidden
              className="bg-line mr-1 h-0.5 w-4 rounded-full sm:w-6"
            />
          ) : null}
          {isDone ? (
            <button
              type="button"
              onClick={() => onStepChange(number)}
              /* On a phone it is its tick alone: the reach makes it a 44px tap. */
              className="text-calm-ink copy-label hover:bg-surface focus-ring relative inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 max-md:after:absolute max-md:after:-inset-x-1.5 max-md:after:-inset-y-1 max-md:after:content-['']"
            >
              <AppIcon
                icon={appIcons.status.active}
                size="sm"
                strokeWidth={3}
              />
              <span className="max-sm:sr-only">{stepLabels[number]}</span>
            </button>
          ) : (
            <span
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "copy-label inline-flex h-9 items-center gap-1.5 px-2",
                isCurrent ? "text-ink" : "text-ink-2",
              )}
            >
              {/* Where you are: the blue disc. A step ahead stays quiet. */}
              <StepNumber number={number} quiet={!isCurrent} />
              <span className={isCurrent ? undefined : "max-sm:sr-only"}>
                {stepLabels[number]}
              </span>
            </span>
          )}
        </li>
      );
    })}
  </ol>
);

/*
 * New Play, in three short steps: the game on its cover shelf, the partner
 * standing with the other first partners (or later), then the
 * Play's name, trainer name and what it tracks. Start writes the Play and
 * opens it.
 */
export const NewPlayWizard = ({ data, onClose }: NewPlayWizardProps) => {
  const initialStarters = data.initial.gameSlug
    ? data.startersByGameSlug[data.initial.gameSlug]
    : undefined;
  const initialPartner =
    initialStarters?.starters.find(
      (starter) => starter.speciesSlug === data.initial.partnerSpeciesSlug,
    ) ?? null;
  const [step, setStep] = useState<Step>(data.initial.gameSlug ? 2 : 1);
  const [gameSlug, setGameSlug] = useState<string | null>(
    data.initial.gameSlug,
  );
  const [partnerId, setPartnerId] = useState<number | null>(
    initialPartner?.speciesId ?? null,
  );
  const [playName, setPlayName] = useState(defaultPlayName);
  const [trainerName, setTrainerName] = useState(data.trainerName ?? "");
  const [owned, setOwned] = useState<number[]>([]);
  const [rules, setRules] = useState<PlayRuleSelection[]>([]);
  /* Null until you change it: the Play then starts from your saved defaults. */
  const [editedTracking, setEditedTracking] = useState<PlayTracking | null>(
    null,
  );
  const tracking =
    editedTracking ?? data.trackingDefaults ?? defaultPlayTracking;
  const { isPending, startPlay } = useStartPlay();
  const download = useGameDownload();
  /* A phone folds tracking and rules away: three screens start a Play. */
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreId = useId();
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const isFirstRender = useRef(true);

  const game = data.games.find((candidate) => candidate.slug === gameSlug);
  const starters = gameSlug
    ? (data.startersByGameSlug[gameSlug]?.starters ?? [])
    : [];
  const isSolo = starters.length === 1;
  const partner =
    (isSolo
      ? starters[0]
      : starters.find((starter) => starter.speciesId === partnerId)) ?? null;
  const expansions = gameSlug
    ? (data.expansionsByGameSlug[gameSlug] ?? [])
    : [];
  const hasCollectibles = gameSlug
    ? hasGameCollectibles(data.collectiblesByGameSlug, gameSlug, owned)
    : false;
  /* Monotype offers the types the picked game has: no Fairy in Red. */
  const types = game ? getGameTypes(data.types, game.generation.number) : [];
  /* A game not on the device yet downloads as the Play starts: online only. */
  const onDevice = useLocalRead(`game-on-device:${gameSlug ?? ""}`, () =>
    gameSlug ? readGameOnDevice(gameSlug) : Promise.resolve(true),
  );
  const needsDownload = onDevice.status === "ready" && !onDevice.data;

  /* Each step's title takes focus, so a screen reader hears where it is. */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    titleRef.current?.focus();
  }, [step]);

  /* What More options opens shows under its button, at the top. */
  useEffect(() => {
    if (!isMoreOpen) return;

    moreButtonRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: "start",
    });
  }, [isMoreOpen]);

  const pickGame = (slug: string | null) => {
    const next = data.games.find((candidate) => candidate.slug === slug);
    const nextTypeIds = next
      ? getGameTypes(data.types, next.generation.number).map((type) => type.id)
      : [];

    setGameSlug(slug);
    setPartnerId(null);
    setOwned([]);
    /* A type the new game doesn't have waits to be picked again. */
    setRules((current) => clearMissingRuleTypes(current, nextTypeIds));
  };

  const start = () => {
    if (!game) return;

    const ruleError = getRuleSelectionError(data.rules, rules);

    if (ruleError) {
      toast.error(ruleError);
      return;
    }

    startPlay(
      {
        challengeRules: rules,
        expansionVersionGroupIds: owned,
        gameSlug: game.slug,
        partner: partner
          ? { formId: partner.formId, speciesId: partner.speciesId }
          : null,
        playName,
        tracking: editedTracking,
        trainerName,
      },
      game.shortName,
    );
  };

  const title =
    step === 1
      ? "Which game are you playing?"
      : step === 2
        ? isSolo && partner
          ? `${partner.name} is your partner`
          : "Who's your partner?"
        : "Name your Play";
  const subtitle =
    step === 2
      ? isSolo
        ? "In this one, your partner is chosen for you."
        : starters.length
          ? "Your first milestone. You can also decide later."
          : "Voydex doesn't know this game's first partners yet. You can add yours later."
      : step === 3
        ? "You can change any of this later, in Play settings."
        : null;
  /* Step 3's band already shows the game and partner. */
  const summary =
    step === 1
      ? game
        ? [game.name, game.regionName, game.platformNames.join(", ")]
            .filter(Boolean)
            .join(" · ")
        : "Pick a game to continue"
      : step === 2
        ? [game?.name, partner?.name].filter(Boolean).join(" · ")
        : null;

  return (
    <section
      aria-labelledby={titleId}
      data-slot="card"
      className={cardClassName}
    >
      <NewPlayClose onClose={onClose} />
      <div className={bodyClassName}>
        <NewPlayStage
          fill={step !== 3}
          castClassName={cn(
            step === 1 && "min-h-6",
            /* On a phone the partners stand at the band's foot, by the thumb. */
            step === 2 && "min-h-56 max-sm:grow sm:min-h-72",
            step === 3 && "min-h-44 sm:min-h-52",
          )}
          cast={
            step === 2 && starters.length ? (
              <PartnerCast
                size="xl"
                starters={starters}
                value={partner?.speciesId ?? null}
                onValueChange={setPartnerId}
              />
            ) : step === 3 && game ? (
              /* The game and its partner, side by side: what this Play is. */
              <div className="flex items-end gap-6 sm:gap-8">
                <span className="flex flex-col items-center gap-1.5">
                  <GameCover
                    alt={game.name}
                    coverImageUrl={game.coverImageUrl}
                    gameName={game.name}
                    gameSlug={game.slug}
                    shape={game.coverShape}
                    size="picker"
                    eager
                  />
                  <PickLabel name={game.shortName} selected />
                </span>
                {partner ? (
                  <PartnerCast
                    size="md"
                    starters={[partner]}
                    value={partner.speciesId}
                  />
                ) : null}
              </div>
            ) : null
          }
        >
          <NewPlaySteps step={step} onStepChange={setStep} />
          <div className="px-6 pt-5 text-center sm:px-10">
            <h1
              id={titleId}
              ref={titleRef}
              tabIndex={-1}
              className="title-section outline-none"
            >
              {title}
            </h1>
            {subtitle ? (
              <p className="text-ink-2 copy-body mx-auto mt-1.5 max-w-[32em]">
                {subtitle}
              </p>
            ) : null}
          </div>
          {step === 1 ? (
            <GameShelfPicker
              ariaLabel="Games"
              coverSize="lg"
              games={data.games}
              value={gameSlug}
              onValueChange={pickGame}
              /* On a phone the shelf stands in the middle of its band. */
              className="mt-2 max-sm:my-auto"
            />
          ) : null}
        </NewPlayStage>

        {step === 3 && game ? (
          <div className="flex flex-col gap-4 px-5 pt-6 pb-2 sm:px-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <FieldLabel htmlFor="new-play-name">Play name</FieldLabel>
                <Input
                  id="new-play-name"
                  required
                  aria-required
                  value={playName}
                  maxLength={200}
                  onChange={(event) => setPlayName(event.currentTarget.value)}
                  placeholder={defaultPlayName}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel htmlFor="new-play-trainer">
                  Trainer name (optional)
                </FieldLabel>
                <Input
                  id="new-play-trainer"
                  value={trainerName}
                  maxLength={TRAINER_NAME_MAX_LENGTH}
                  autoComplete="nickname"
                  onChange={(event) =>
                    setTrainerName(event.currentTarget.value)
                  }
                  placeholder="Trainer name"
                />
              </div>
            </div>
            {expansions.length ? (
              <NewPlayExpansions
                expansions={expansions}
                owned={owned}
                onOwnedChange={setOwned}
              />
            ) : null}
            {/* Only a phone folds them: a computer has the room. */}
            <Button
              type="button"
              variant="secondary"
              ref={moreButtonRef}
              aria-expanded={isMoreOpen}
              aria-controls={moreId}
              onClick={() => setIsMoreOpen((current) => !current)}
              className="self-start sm:hidden"
            >
              More options
              <AppIcon
                icon={appIcons.actions.expand}
                inline="end"
                className={cn(isMoreOpen && "rotate-180")}
              />
            </Button>
            <div
              id={moreId}
              className={cn(
                "flex flex-col gap-4",
                !isMoreOpen && "max-sm:hidden",
              )}
            >
              <NewPlayTracking
                hasCollectibles={hasCollectibles}
                tracking={tracking}
                onChange={setEditedTracking}
              />
              <NewPlayRules
                ruleChoices={data.rules}
                presets={data.presets}
                rules={rules}
                types={types}
                onChange={setRules}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className={footClassName}>
        {download ? (
          <div className="mr-auto flex min-w-0 basis-full flex-col gap-1.5 sm:basis-64">
            <p aria-live="polite" className="text-ink-2 copy-note">
              {download.progress.step === "downloading"
                ? `Downloading ${download.name}`
                : `Saving ${download.name} on this device`}
            </p>
            <Progress
              aria-label="Game download"
              value={getGameDataPercent(download.progress)}
            />
          </div>
        ) : (
          <p
            aria-live="polite"
            className="text-ink-2 copy-note mr-auto min-w-0 basis-full max-sm:empty:hidden sm:basis-auto"
          >
            {summary}
          </p>
        )}
        {step === 1 ? (
          <Button
            type="button"
            className={footButtonClassName}
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
        ) : (
          <Button
            type="button"
            className={footButtonClassName}
            variant="secondary"
            disabled={isPending}
            onClick={() => setStep((current) => (current - 1) as Step)}
          >
            Back
          </Button>
        )}
        {step === 1 ? (
          <NeedsInternet
            className="max-sm:flex-1 max-sm:*:flex-1"
            needed={needsDownload}
            reason={gameDownloadReason}
          >
            {(offline) => (
              <Button
                type="button"
                className={footButtonClassName}
                disabled={!game || offline}
                onClick={() => setStep(2)}
              >
                Next
                <AppIcon icon={appIcons.actions.continue} inline="end" />
              </Button>
            )}
          </NeedsInternet>
        ) : step === 2 ? (
          <Button
            type="button"
            className={footButtonClassName}
            onClick={() => setStep(3)}
          >
            {partner || !starters.length ? (
              <>
                Next
                <AppIcon icon={appIcons.actions.continue} inline="end" />
              </>
            ) : (
              "Decide later"
            )}
          </Button>
        ) : (
          <NeedsInternet
            className="max-sm:flex-1 max-sm:*:flex-1"
            needed={needsDownload}
            reason={gameDownloadReason}
          >
            {(offline) => (
              <Button
                type="button"
                className={footButtonClassName}
                disabled={isPending || offline || !playName.trim()}
                onClick={start}
              >
                {isPending ? (
                  <Spinner className="size-4" />
                ) : (
                  <AppIcon icon={appIcons.status.active} inline="start" />
                )}
                {partner
                  ? `Start with ${partner.name}`
                  : `Start your ${game?.shortName ?? ""} Play`}
              </Button>
            )}
          </NeedsInternet>
        )}
      </div>
    </section>
  );
};

/*
 * New Play when Voydex couldn't read the games: the same card, saying so,
 * with Try again (which reads Mainline again).
 */
export const NewPlayUnavailable = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      data-slot="card"
      className={cardClassName}
    >
      <NewPlayClose onClose={onClose} />
      <div className={bodyClassName}>
        <NewPlayStage fill castClassName="min-h-6">
          <NewPlaySteps step={1} onStepChange={() => undefined} />
          <div className="px-6 pt-5 text-center sm:px-10">
            <h1 id={titleId} className="title-section">
              Which game are you playing?
            </h1>
          </div>
          <div
            role="alert"
            className="text-ink-2 copy-body mt-2 flex min-h-56 flex-col items-center justify-center gap-3 px-6 sm:min-h-64"
          >
            <p>Voydex couldn&apos;t load the games right now.</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.refresh()}
            >
              Try again
            </Button>
          </div>
        </NewPlayStage>
      </div>

      <div className={footClassName}>
        <p className="text-ink-2 copy-note mr-auto min-w-0 basis-full sm:basis-auto">
          Pick a game to continue
        </p>
        <Button
          type="button"
          className={footButtonClassName}
          variant="secondary"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button type="button" className={footButtonClassName} disabled>
          Next
          <AppIcon icon={appIcons.actions.continue} inline="end" />
        </Button>
      </div>
    </section>
  );
};

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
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
import { NeedsInternet } from "@/shared/components/page/needs-internet";
import { useStartPlay } from "@/modules/mainline/features/plays/shared/client/use-start-play";
import { NewPlayExpansions } from "@/modules/mainline/features/plays/new/components/new-play-expansions";
import { NewPlayRules } from "@/modules/mainline/features/plays/new/components/new-play-rules";
import { NewPlayTracking } from "@/modules/mainline/features/plays/new/components/new-play-tracking";
import { PickLabel } from "@/modules/mainline/features/plays/shared/components/partner-figure";
import { PartnerCast } from "@/modules/mainline/features/plays/shared/components/partner-cast";
import {
  PickCard,
  PickCardBody,
  PickCardClose,
  PickCardFoot,
  PickCardHead,
  PickCardStage,
  pickCardFootButtonClassName,
} from "@/modules/mainline/shared/components/pick-card";
import type { NewPlayWizardData } from "@/modules/mainline/features/plays/new/types";
import {
  getNewPlayName,
  keepTypedPlayName,
} from "@/modules/mainline/features/plays/new/utils/new-play-name";
import { getDefaultPlayName } from "@/modules/mainline/features/plays/shared/utils/new-play-input";
import {
  clearMissingRuleTypes,
  getRuleSelectionError,
  type PlayRuleSelection,
} from "@/modules/mainline/shared/data/challenge-rule-options";
import { getGameTypes } from "@/modules/reference/features/games/domain/game-types";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import { hasGameCollectibles } from "@/modules/reference/features/games/data/game-collectibles";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { StepTrail } from "@/shared/components/page/step-trail";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { FieldLabel } from "@/shared/components/ui/field";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";
import { getScrollBehavior } from "@/shared/utils/motion";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { PartnerTile } from "@/modules/mainline/features/plays/shared/components/partner-tile";

type NewPlayWizardProps = {
  data: NewPlayWizardData;
  /* Close and Cancel: New Play is a dialog over the page (v3 `npxopen`). */
  onClose: () => void;
};

type Step = 1 | 2 | 3;

const stepLabels = ["Game", "Partner", "Name"] as const;

/* v3 `.npx-steps`: where you are; finished steps take you back. */
const NewPlaySteps = ({
  onStepChange,
  step,
}: {
  onStepChange: (step: Step) => void;
  step: Step;
}) => (
  <StepTrail
    current={step}
    labels={stepLabels}
    onStepChange={(number) => onStepChange(number as Step)}
  />
);

/*
 * New Play, in three short steps: the game on its cover shelf, the partner
 * standing with the other first partners (or later), then the
 * Play's name, trainer name and what it tracks. Start writes the Play and
 * opens it. On a phone the game is a searchable list and the partners are
 * rows under the question, and the steps stay pinned with the close.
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
  /* Null until you type one: the name then follows the game ("Blue Journey"). */
  const [typedPlayName, setTypedPlayName] = useState<string | null>(null);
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
  const playName = getNewPlayName(typedPlayName, game?.shortName);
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
    /* A name of your own stays. The default moves to the new game. */
    setTypedPlayName((current) => keepTypedPlayName(current, game?.shortName));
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

    startPlay({
      challengeRules: rules,
      expansionVersionGroupIds: owned,
      gameSlug: game.slug,
      partner: partner
        ? { formId: partner.formId, speciesId: partner.speciesId }
        : null,
      playName,
      tracking: editedTracking,
      trainerName,
    });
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
        ? [game.name]
        : ["Pick a game to continue"]
      : step === 2
        ? [game?.name, partner?.name]
        : null;

  return (
    <PickCard aria-labelledby={titleId}>
      <PickCardClose label="Close New Play" onClose={onClose} />
      <PickCardHead>
        <NewPlaySteps step={step} onStepChange={setStep} />
      </PickCardHead>
      <PickCardBody>
        <PickCardStage
          castClassName={cn(
            step === 1 && "min-h-6",
            /* On a phone the partners leave the band: rows below. */
            step === 2 && "min-h-72 max-sm:hidden",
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
          <div className="px-6 pt-4 text-center sm:px-10">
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
              className="mt-2 max-sm:hidden"
            />
          ) : (
            <div className="h-4 sm:hidden" />
          )}
        </PickCardStage>

        {step === 1 ? (
          <GameShelfPicker
            ariaLabel="Games"
            layout="list"
            games={data.games}
            value={gameSlug}
            onValueChange={pickGame}
            className="sm:hidden"
          />
        ) : null}

        {step === 2 && starters.length ? (
          <div
            role={isSolo ? undefined : "group"}
            aria-label={isSolo ? undefined : "First partners"}
            className="flex flex-col gap-2 px-5 pt-5 sm:hidden"
          >
            {starters.map((starter) => {
              const isPicked = partner?.speciesId === starter.speciesId;

              return (
                <PartnerTile
                  key={starter.speciesId}
                  layout="row"
                  picked={isPicked}
                  imageUrl={starter.imageUrl}
                  name={starter.name}
                  primaryType={starter.typePair.primaryType}
                  secondaryType={starter.typePair.secondaryType}
                  /* A game that gives you your partner: it only stands there. */
                  {...(isSolo
                    ? {}
                    : {
                        "aria-label": `${starter.name} is my partner`,
                        onClick: () =>
                          setPartnerId(isPicked ? null : starter.speciesId),
                      })}
                />
              );
            })}
          </div>
        ) : null}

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
                  onChange={(event) =>
                    setTypedPlayName(event.currentTarget.value)
                  }
                  placeholder={getDefaultPlayName(game.shortName)}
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
      </PickCardBody>

      <PickCardFoot>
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
            {summary ? <FactRow facts={summary} /> : null}
          </p>
        )}
        {step === 1 ? (
          <Button
            type="button"
            className={pickCardFootButtonClassName}
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
        ) : (
          <Button
            type="button"
            className={pickCardFootButtonClassName}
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
                className={pickCardFootButtonClassName}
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
            className={pickCardFootButtonClassName}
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
                className={pickCardFootButtonClassName}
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
      </PickCardFoot>
    </PickCard>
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
    <PickCard aria-labelledby={titleId}>
      <PickCardClose label="Close New Play" onClose={onClose} />
      <PickCardHead>
        <NewPlaySteps step={1} onStepChange={() => undefined} />
      </PickCardHead>
      <PickCardBody>
        <PickCardStage fill castClassName="min-h-6">
          <div className="px-6 pt-4 text-center sm:px-10">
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
        </PickCardStage>
      </PickCardBody>

      <PickCardFoot>
        <p className="text-ink-2 copy-note mr-auto min-w-0 basis-full sm:basis-auto">
          Pick a game to continue
        </p>
        <Button
          type="button"
          className={pickCardFootButtonClassName}
          variant="secondary"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button type="button" className={pickCardFootButtonClassName} disabled>
          Next
          <AppIcon icon={appIcons.actions.continue} inline="end" />
        </Button>
      </PickCardFoot>
    </PickCard>
  );
};

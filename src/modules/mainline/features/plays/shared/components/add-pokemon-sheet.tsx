"use client";

import { useLocalDataRevision } from "@/platform/local-db/local-db-context";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  checkPokemonRules,
  emptyRuleCheckContext,
  type RuleCheckContext,
  type RuleCheckPokemon,
} from "@/modules/mainline/features/plays/shared/data/rule-checks";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SearchControl } from "@/shared/components/search-control";
import { appRoutes } from "@/config/routes";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Link } from "@/shared/components/link";
import { Spinner } from "@/shared/components/ui/spinner";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { addMainlinePlayPokemonAction } from "@/modules/mainline/features/plays/shared/client/add-team-member-action";
import { loadPokemonBuildOptionsAction } from "@/modules/mainline/features/plays/shared/client/pokemon-build-options-action";
import { loadMainlinePlayPokemonChoicesAction } from "@/modules/mainline/features/plays/shared/client/pokemon-choices-action";
import {
  removeMainlinePlayPokemonAction,
  replaceMainlinePlayPokemonAction,
} from "@/modules/mainline/features/plays/shared/client/team-member-remove-actions";
import {
  filterPokemonChoices,
  getPokemonChoiceTypes,
  type PokemonChoice,
} from "@/modules/mainline/features/plays/shared/utils/pokemon-choices";
import {
  AddPokemonChoiceStep,
  type AddPokemonLoadState,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-choice-step";
import {
  AddPokemonDetailsStep,
  type AddPokemonPlacement,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-details-step";
import type { PokemonBuildOptions } from "@/modules/mainline/features/plays/shared/client/pokemon-build-options-reader";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import {
  PokemonBuildSection,
  type PokemonBuildChoicesState,
  type PokemonBuildValues,
} from "@/modules/mainline/shared/components/pokemon-build-section";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import { FactRow } from "@/shared/components/fact-row";

/*
 * A Pokémon to pick as the Play's rule checks read it; its shininess isn't
 * known yet, and its nickname and level only once they're typed.
 */
const toChoiceRuleCheck = (
  choice: PokemonChoice,
  { level, nickname }: { level: number | null; nickname: string | null },
): RuleCheckPokemon => ({
  formId: choice.formId,
  isShiny: null,
  /* Only a level the save would take: a whole number from 1 to 100. */
  level:
    level !== null && Number.isInteger(level) && level >= 1 && level <= 100
      ? level
      : null,
  name: choice.speciesName,
  nickname,
  speciesId: choice.speciesId,
  typeIds: getPokemonChoiceTypes(choice).map((type) => type.id),
});

export type AddPokemonPreset = {
  formSlug: string | null;
  speciesSlug: string;
};

/* Adding to the roster, or choosing who replaces one of your Pokémon. */
export type AddPokemonMode =
  { kind: "add" } | { kind: "replace"; name: string; playPokemonId: string };

/* The list grows as you scroll, so a whole Pokédex opens at once. */
const choiceBatchSize = 48;

/* A build pick as the add action takes it; null when not recorded. */
const toBuildId = (value: string, supported: boolean) =>
  supported && value ? Number(value) : null;

/* Nothing picked: the build every new pick starts from. */
const emptyBuild: PokemonBuildValues = {
  abilityId: "",
  gender: "any",
  heldItemId: "",
  moveIds: ["", "", "", ""],
  natureId: "",
};

/* The picked form's choices, loaded once it is picked. */
type AddPokemonBuildState =
  | { formId: number; message: string; status: "error" }
  | {
      formId: number;
      gameName: string;
      options: PokemonBuildOptions;
      status: "ready";
    };

/* What the shared Build section lists, from the Play's game. */
const toBuildChoices = (
  state: AddPokemonBuildState | null,
): PokemonBuildChoicesState =>
  !state
    ? { status: "loading" }
    : state.status === "error"
      ? { message: state.message, status: "error" }
      : {
          choices: {
            abilities: state.options.abilities.map((ability) => ({
              info: ability.effect ?? undefined,
              label: ability.name,
              value: String(ability.id),
            })),
            heldItems: toItemOptions(state.options.heldItems, "held"),
            moves: toMoveSlotOptions(state.options.moves),
            movesOnDevice: state.options.movesOnDevice,
            natures: toNatureOptions(state.options.natures),
          },
          status: "ready",
        };

/*
 * Add Pokémon (v3 `addMonSheet`): first which Pokémon, from the whole of the
 * Play's Pokédex in order or searched by name or number, then the Pokémon
 * laid out as a Plan's slot sheet: its nickname, level and where it goes,
 * and its build (nature, ability, held item and moves), which opens in
 * place through the same Build section as the Planner's. A bottom sheet on
 * phones, a side sheet wider. Once added, the toast offers Undo. It also
 * picks who replaces a Pokémon, from the editor.
 */
export const AddPokemonSheet = ({
  mechanics,
  mode = { kind: "add" },
  onAdded,
  onOpenChange,
  open,
  placement: requestedPlacement = null,
  playId,
  preset = null,
  reserveCount,
  rosterHref,
  ruleChecks = emptyRuleCheckContext,
  teamCount,
}: {
  /* The Play's game: the build offers only what it records. */
  mechanics: GameMechanicsProfile;
  mode?: AddPokemonMode;
  /* The new Pokémon, so the Roster can select it. */
  onAdded?: (playPokemonId: string) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  /*
   * Where it goes unless you pick the other, such as the reserve from the
   * reserve's add tile; left out, the team while it has room.
   */
  placement?: AddPokemonPlacement | null;
  playId: string;
  preset?: AddPokemonPreset | null;
  reserveCount: number;
  /*
   * Where the Play's Roster is, when the sheet is open somewhere else (the
   * Codex): the toast then offers "Open the roster".
   */
  rosterHref?: string;
  /* What the Play's rules check, to warn about a pick before it's added. */
  ruleChecks?: RuleCheckContext;
  teamCount: number;
}) => {
  const router = useRouter();
  const id = useId();
  const [loadState, setLoadState] = useState<AddPokemonLoadState>({
    status: "idle",
  });
  const [presetMissing, setPresetMissing] = useState(false);
  const [query, setQuery] = useState("");
  const [shownCount, setShownCount] = useState(choiceBatchSize);
  const [rulesOnly, setRulesOnly] = useState(false);
  const [picked, setPicked] = useState<PokemonChoice | null>(null);
  const [nickname, setNickname] = useState("");
  const [level, setLevel] = useState("");
  const [buildOpen, setBuildOpen] = useState(false);
  const [build, setBuild] = useState<PokemonBuildValues>(emptyBuild);
  const [buildState, setBuildState] = useState<AddPokemonBuildState | null>(
    null,
  );
  const teamIsFull = teamCount >= 6;
  const reserveIsFull = reserveCount >= 6;
  const defaultPlacement: AddPokemonPlacement =
    (requestedPlacement === "reserve" && !reserveIsFull) || teamIsFull
      ? "reserve"
      : "team";
  const [placement, setPlacement] =
    useState<AddPokemonPlacement>(defaultPlacement);
  /* Each opening starts where it was asked to. */
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);

    if (open) {
      setPlacement(defaultPlacement);
    }
  }
  const isPhone = useIsMobile();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const isReplace = mode.kind === "replace";
  const rosterIsFull = !isReplace && teamIsFull && reserveIsFull;
  const supports = {
    abilities: supportsGameMechanic(mechanics, gameMechanics.abilities),
    heldItems: supportsGameMechanic(mechanics, gameMechanics.heldItems),
    natures: supportsGameMechanic(mechanics, gameMechanics.natures),
  };
  const pickedFormId = picked?.formId ?? null;
  const versionGroupSlug =
    loadState.status === "ready" ? loadState.versionGroupSlug : null;
  const codexHref =
    picked && versionGroupSlug && picked.speciesSlug !== preset?.speciesSlug
      ? appRoutes.codexPokemonEntry(versionGroupSlug, picked.speciesSlug)
      : null;

  /* The choices load once, the first time the sheet opens. */
  const isLoadingRef = useRef(false);

  useEffect(() => {
    if (!open || loadState.status !== "idle" || isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;
    void loadMainlinePlayPokemonChoicesAction({
      formSlug: preset?.formSlug ?? null,
      playId,
      speciesSlug: preset?.speciesSlug ?? null,
    }).then((result) => {
      isLoadingRef.current = false;

      if (result.status === "error") {
        setLoadState({ message: result.message, status: "error" });
        return;
      }

      setLoadState({
        choices: result.choices,
        pokedexName: result.pokedexName,
        status: "ready",
        versionGroupSlug: result.versionGroupSlug,
      });

      if (preset) {
        if (result.preset) {
          setPicked(result.preset);
        } else {
          setPresetMissing(true);
        }
      }
    });
  }, [loadState.status, open, playId, preset]);

  /* Again once the game's moves come in, if they weren't on the device. */
  const movesRevision = useLocalDataRevision(
    buildState?.status === "ready" && !buildState.options.movesOnDevice,
  );

  /* The build's choices load once a Pokémon is picked to add. */
  useEffect(() => {
    if (!open || isReplace || pickedFormId === null) {
      return;
    }

    let isCurrent = true;

    void loadPokemonBuildOptionsAction({ formId: pickedFormId, playId }).then(
      (result) => {
        if (!isCurrent) {
          return;
        }

        setBuildState(
          result.status === "error"
            ? { formId: pickedFormId, message: result.message, status: "error" }
            : {
                formId: pickedFormId,
                gameName: result.gameName,
                options: result.options,
                status: "ready",
              },
        );
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [isReplace, movesRevision, open, pickedFormId, playId]);

  /* Another Pokémon, or another of its patterns, starts its details over. */
  const pick = (choice: PokemonChoice | null) => {
    setPicked(choice);
    setBuild(emptyBuild);
    setBuildOpen(false);
  };

  const search = (nextQuery: string) => {
    setQuery(nextQuery);
    setShownCount(choiceBatchSize);
  };

  const showMore = useCallback(
    () => setShownCount((count) => count + choiceBatchSize),
    [],
  );

  const reset = () => {
    search("");
    pick(null);
    setNickname("");
    setLevel("");
    setError(null);
    setPresetMissing(false);
    setPlacement(defaultPlacement);
  };

  const changeOpen = (nextOpen: boolean) => {
    if (isSaving) {
      return;
    }

    onOpenChange(nextOpen);

    if (!nextOpen) {
      reset();
    }
  };

  const parsedLevel = level.trim() ? Number(level) : null;

  /* Undo takes the Pokémon off again with its "added" moment, together. */
  const undoAdd = (playPokemonId: string) => {
    void removeMainlinePlayPokemonAction({
      playId,
      playPokemonId,
      undoAdd: true,
    }).then((result) => {
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success("Taken off again");
    });
  };

  const save = () => {
    if (!picked) {
      return;
    }

    startSaving(async () => {
      const name = nickname.trim() || picked.speciesName;

      if (mode.kind === "replace") {
        const result = await replaceMainlinePlayPokemonAction({
          level: parsedLevel,
          nickname: nickname.trim() || null,
          playId,
          playPokemonId: mode.playPokemonId,
          replacementFormId: picked.formId,
          replacementSpeciesId: picked.speciesId,
        });

        if (result.status === "error") {
          setError(result.message);
          return;
        }

        onOpenChange(false);
        reset();
        toast.success(`${name} replaced ${mode.name}`);
        return;
      }

      const result = await addMainlinePlayPokemonAction({
        abilityId: toBuildId(build.abilityId, supports.abilities),
        formId: picked.formId,
        heldItemId: toBuildId(build.heldItemId, supports.heldItems),
        level: parsedLevel,
        moveIds: build.moveIds.filter(Boolean).map(Number),
        natureId: toBuildId(build.natureId, supports.natures),
        nickname: nickname.trim() || null,
        placement,
        playId,
        speciesId: picked.speciesId,
      });

      if (result.status === "error") {
        setError(result.message);
        return;
      }

      onOpenChange(false);
      reset();

      if (result.playPokemonId) {
        const playPokemonId = result.playPokemonId;
        onAdded?.(playPokemonId);
        const undo = {
          label: "Undo",
          onClick: () => undoAdd(playPokemonId),
        };

        toast.success(`${name} ${result.message}`, {
          ...(rosterHref
            ? {
                action: {
                  label: "Open the roster",
                  onClick: () => router.push(rosterHref),
                },
                cancel: undo,
              }
            : { action: undo }),
        });
      }
    });
  };

  const choices = loadState.status === "ready" ? loadState.choices : [];
  const pokedexName =
    loadState.status === "ready" ? (loadState.pokedexName ?? "Pokédex") : "";
  const results = query.trim() ? filterPokemonChoices(choices, query) : choices;
  const step = picked ? 2 : 1;

  const searchControl = (
    <SearchControl
      id={`${id}-search`}
      ariaLabel="Search Pokémon"
      value={query}
      onValueChange={search}
      placeholder={
        pokedexName
          ? `Search by name or ${pokedexName} number`
          : "Search by name or number"
      }
      autoComplete="off"
    />
  );

  /*
   * The rules a Pokémon would break as it stands. Its nickname and level are
   * chosen in the next step, so Nickname everything and Level caps wait for
   * them.
   */
  const getBrokenRules = (choice: PokemonChoice) =>
    checkPokemonRules(
      toChoiceRuleCheck(choice, { level: null, nickname: null }),
      ruleChecks,
    )
      .filter((warning) => warning.ruleKind !== "nickname_everything")
      .map((warning) => warning.ruleName);

  const stepOne = (
    <AddPokemonChoiceStep
      getBrokenRules={getBrokenRules}
      rulesOnly={rulesOnly}
      onRulesOnlyChange={setRulesOnly}
      loadState={loadState}
      onPick={pick}
      onRetry={() => setLoadState({ status: "idle" })}
      onShowMore={showMore}
      pokedexName={pokedexName}
      presetMissing={presetMissing}
      query={query}
      results={results}
      shownCount={shownCount}
    />
  );

  const warnings = picked
    ? checkPokemonRules(
        toChoiceRuleCheck(picked, {
          level: parsedLevel,
          nickname: nickname.trim() || null,
        }),
        ruleChecks,
      ).map((warning) => ({ ...warning, key: warning.ruleId }))
    : [];

  const stepTwo = picked ? (
    <AddPokemonDetailsStep
      build={
        isReplace ? null : (
          <PokemonBuildSection
            id={id}
            gameName={
              buildState?.status === "ready" ? buildState.gameName : null
            }
            emptyLabel="Not recorded"
            emptyMoveLabel="Empty move slot"
            offers={{
              ability: supports.abilities,
              /* Add doesn't record a gender yet; Edit does. */
              gender: false,
              heldItem: supports.heldItems,
              nature: supports.natures,
            }}
            open={buildOpen}
            onOpen={() => setBuildOpen(true)}
            values={build}
            choices={toBuildChoices(
              buildState?.formId === pickedFormId ? buildState : null,
            )}
            onChange={(changes) =>
              setBuild((current) => ({ ...current, ...changes }))
            }
            onRemove={() => {
              setBuild(emptyBuild);
              setBuildOpen(false);
            }}
          />
        )
      }
      error={error}
      id={id}
      level={level}
      nickname={nickname}
      onLevelChange={setLevel}
      onNicknameChange={setNickname}
      /*
       * Another of its patterns keeps what is typed and picked: a pattern
       * changes only its looks.
       */
      onPatternChange={(pattern) =>
        setPicked({ ...pattern, patterns: picked.patterns })
      }
      onPlacementChange={setPlacement}
      focusLevel={isPhone}
      onSubmit={save}
      picked={picked}
      placement={placement}
      replacesName={isReplace ? mode.name : null}
      reserveIsFull={reserveIsFull}
      teamCount={teamCount}
      warnings={warnings}
    />
  ) : null;

  return (
    <OverlaySheet
      open={open}
      onOpenChange={changeOpen}
      /* On a phone it opens on the search, with the keyboard up. */
      initialFocus={
        isPhone && step === 1
          ? () => document.getElementById(`${id}-search`)
          : undefined
      }
      /* As a Plan's slot sheet: its types, then what it is here. */
      description={
        isReplace ? (
          `Replace ${mode.name}`
        ) : picked ? (
          <FactRow
            className="tabular-nums"
            facts={[formatPokedexNumber(picked.number), picked.formName]}
          />
        ) : undefined
      }
      title={step === 1 ? "Which Pokémon?" : (picked?.speciesName ?? "")}
      toolbar={step === 1 ? searchControl : undefined}
      headBleed={Boolean(picked)}
      meta={
        picked ? (
          <PokemonTypeList
            types={getPokemonChoiceTypes(picked)}
            badgeDisplay="icon-label"
            badgeSize="sm"
            className="flex flex-wrap gap-1.5"
          />
        ) : undefined
      }
      head={
        picked
          ? pokemonSheetHead({
              imageUrl: picked.imageUrl,
              name: picked.speciesName,
              type:
                picked.primaryType && isPokemonTypeSlug(picked.primaryType.slug)
                  ? picked.primaryType.slug
                  : null,
              /*
               * As a Plan's slot: another Pokémon, from the list again, and
               * its Codex entry in the Play's game, unless the sheet was
               * opened from that entry.
               */
              actions: (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={isSaving}
                    onClick={() => {
                      pick(null);
                      setError(null);
                      /* The list again, with focus back in its search. */
                      setTimeout(
                        () => document.getElementById(`${id}-search`)?.focus(),
                        0,
                      );
                    }}
                  >
                    <AppIcon icon={appIcons.actions.search} inline="start" />
                    Swap Pokémon
                  </Button>
                  {codexHref ? (
                    <Link
                      href={codexHref}
                      className={buttonVariants({ variant: "secondary" })}
                    >
                      <AppIcon icon={appIcons.modules.codex} inline="start" />
                      Open in Codex
                    </Link>
                  ) : null}
                </div>
              ),
            })
          : undefined
      }
      footer={
        step === 1 ? (
          <>
            <span className="text-ink-3 copy-label mr-auto">Step 1 of 2</span>
            <Button
              type="button"
              variant="secondary"
              onClick={() => changeOpen(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            type="submit"
            form={`${id}-form`}
            className="ml-auto"
            disabled={isSaving || rosterIsFull}
            aria-busy={isSaving}
          >
            {isSaving ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <AppIcon icon={appIcons.actions.create} inline="start" />
            )}
            {isReplace
              ? `Replace with ${picked?.speciesName ?? ""}`
              : `Add ${picked?.speciesName ?? ""}`}
          </Button>
        )
      }
    >
      {step === 1 ? stepOne : stepTwo}
    </OverlaySheet>
  );
};

"use client";

import { useLocalDataRevision } from "@/platform/local-db/local-db-context";
import { useCallback, useEffect, useId, useRef, useState } from "react";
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
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import {
  OverlaySheet,
  type OverlaySheetProps,
} from "@/shared/components/overlays/overlay-sheet";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SearchControl } from "@/shared/components/fields/search-control";
import { appRoutes } from "@/config/routes";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useSaving } from "@/shared/hooks/use-saving";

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
import { toPokemonFieldChoices } from "@/modules/mainline/features/plays/shared/components/pokemon-field-choices";
import {
  getTeamMemberEditorSupport,
  toPokemonFieldOffers,
  toUpdateTeamMemberInput,
  type TeamMemberEditorOptions,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { CodexEntryLink } from "@/modules/mainline/shared/components/codex-entry-link";
import type { PokemonFieldChoicesState } from "@/modules/mainline/shared/components/pokemon-fields";
import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/*
 * A Pokémon to pick as the Play's rule checks read it; its nickname, level
 * and shininess are known only in its details.
 */
const toChoiceRuleCheck = (
  choice: PokemonChoice,
  {
    isShiny,
    level,
    nickname,
  }: { isShiny: boolean | null; level: number | null; nickname: string | null },
): RuleCheckPokemon => ({
  formId: choice.formId,
  isShiny,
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

/* The picked form's choices, loaded once it is picked. */
type AddPokemonOptionsState =
  | { formId: number; message: string; status: "error" }
  | {
      canGigantamax: boolean;
      formId: number;
      options: TeamMemberEditorOptions;
      status: "ready";
    };

/* What the shared fields list, from the Play's game. */
const toFieldsState = (
  state: AddPokemonOptionsState | null,
): PokemonFieldChoicesState =>
  !state
    ? { choices: {}, status: "loading" }
    : state.status === "error"
      ? { choices: {}, message: state.message, status: "error" }
      : { choices: toPokemonFieldChoices(state.options), status: "ready" };

/*
 * Add Pokémon (v3 `addMonSheet`): first which Pokémon, from the whole of the
 * Play's Pokédex in order or searched by name or number, then the Pokémon
 * in the fields your team's sheet has. A bottom sheet on
 * phones, a side sheet wider. Once added, the toast offers Undo. It also
 * picks who replaces a Pokémon, from the editor.
 */
export const AddPokemonSheet = ({
  finalFocus,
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
  /* Where focus returns on close, when what opened it may be gone. */
  finalFocus?: OverlaySheetProps["finalFocus"];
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
  const [values, setValues] = useState(emptyPokemonFieldValues);
  const [optionsState, setOptionsState] =
    useState<AddPokemonOptionsState | null>(null);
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
  const [isSaving, startSaving] = useSaving();
  const isReplace = mode.kind === "replace";
  const rosterIsFull = !isReplace && teamIsFull && reserveIsFull;
  const pickedFormId = picked?.formId ?? null;
  const pickedSpeciesId = picked?.speciesId ?? null;
  const pickedOptions =
    optionsState?.formId === pickedFormId ? optionsState : null;
  const supports = getTeamMemberEditorSupport(mechanics, {
    canGigantamax:
      pickedOptions?.status === "ready" && pickedOptions.canGigantamax,
    hasGigantamaxFactor: false,
  });
  /* Its form's one Tera Type shows, and is never saved as a pick. */
  const fixedTeraTypeId =
    pickedOptions?.status === "ready"
      ? pickedOptions.options.fixedTeraTypeId
      : null;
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
    optionsState?.status === "ready" && !optionsState.options.movesOnDevice,
  );

  /* Its choices load once a Pokémon is picked to add. */
  useEffect(() => {
    if (
      !open ||
      isReplace ||
      pickedFormId === null ||
      pickedSpeciesId === null
    ) {
      return;
    }

    let isCurrent = true;

    void loadPokemonBuildOptionsAction({
      formId: pickedFormId,
      playId,
      speciesId: pickedSpeciesId,
    }).then((result) => {
      if (!isCurrent) {
        return;
      }

      setOptionsState(
        result.status === "error"
          ? { formId: pickedFormId, message: result.message, status: "error" }
          : {
              formId: pickedFormId,
              canGigantamax: result.canGigantamax,
              options: result.options,
              status: "ready",
            },
      );
    });

    return () => {
      isCurrent = false;
    };
  }, [isReplace, movesRevision, open, pickedFormId, pickedSpeciesId, playId]);

  /* Another Pokémon keeps its name and level, and starts the rest over. */
  const pick = (choice: PokemonChoice | null) => {
    setPicked(choice);
    setValues((current) => ({
      ...emptyPokemonFieldValues,
      level: current.level,
      nickname: current.nickname,
    }));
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
    setPicked(null);
    setValues(emptyPokemonFieldValues);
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

  const parsedLevel = values.level.trim() ? Number(values.level) : null;
  const nickname = values.nickname.trim();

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

    void startSaving(async () => {
      const name = nickname || picked.speciesName;

      if (mode.kind === "replace") {
        const result = await replaceMainlinePlayPokemonAction({
          level: parsedLevel,
          nickname: nickname || null,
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

      let details;

      try {
        details = toUpdateTeamMemberInput(values, supports);
      } catch (inputError) {
        setError(
          inputError instanceof Error
            ? inputError.message
            : "That can't be saved.",
        );
        return;
      }

      const result = await addMainlinePlayPokemonAction({
        details,
        formId: picked.formId,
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
      toChoiceRuleCheck(choice, { isShiny: null, level: null, nickname: null }),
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
          /* Replace doesn't ask. */
          isShiny: isReplace ? null : values.isShiny,
          level: parsedLevel,
          nickname: nickname || null,
        }),
        ruleChecks,
      ).map((warning) => ({ ...warning, key: warning.ruleId }))
    : [];

  const stepTwo = picked ? (
    <AddPokemonDetailsStep
      change={(field, value) => {
        setValues((current) => ({ ...current, [field]: value }));
        setError(null);
      }}
      error={error}
      id={id}
      /* Replace keeps a name and a level: the rest waits for Edit. */
      offers={
        isReplace
          ? { level: true, nickname: true }
          : toPokemonFieldOffers(supports)
      }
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
      state={toFieldsState(pickedOptions)}
      teamCount={teamCount}
      teraTypeLocked={fixedTeraTypeId !== null}
      values={
        fixedTeraTypeId === null
          ? values
          : { ...values, teraTypeId: String(fixedTeraTypeId) }
      }
      warnings={warnings}
    />
  ) : null;

  return (
    <OverlaySheet
      open={open}
      onOpenChange={changeOpen}
      finalFocus={finalFocus}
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
                  {codexHref ? <CodexEntryLink href={codexHref} /> : null}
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
            disabled={rosterIsFull}
            pending={isSaving}
          >
            <AppIcon icon={appIcons.actions.create} inline="start" />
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

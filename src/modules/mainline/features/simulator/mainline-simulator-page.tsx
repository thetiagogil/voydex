"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  readSavedSetups,
  writeCurrentSetup,
  writeSavedSetups,
} from "@/modules/mainline/features/simulator/client/simulator-saves";
import { useSimulatorAnswer } from "@/modules/mainline/features/simulator/client/use-simulator-answer";
import { useSimulatorSetup } from "@/modules/mainline/features/simulator/client/use-simulator-setup";
import {
  addPokemon,
  getAssumedLevel,
  hasWorkToLose,
  isEmptySetup,
  putTeam,
  removePokemon,
  swapPokemon,
  updatePokemon,
} from "@/modules/mainline/features/simulator/data/simulator-setup";
import {
  suggestSetupName,
  withSavedSetup,
} from "@/modules/mainline/features/simulator/data/simulator-storage";
import { sideTitles } from "@/modules/mainline/features/simulator/data/simulator-sides";
import {
  SimulatorMatchupsSection,
  SimulatorPlaysSection,
  SimulatorVerdictSection,
} from "@/modules/mainline/features/simulator/sections/simulator-answer-section";
import { SimulatorAssumedSection } from "@/modules/mainline/features/simulator/sections/simulator-assumed-section";
import { SimulatorBuildSheet } from "@/modules/mainline/features/simulator/sections/simulator-build-sheet";
import { SimulatorSavedSheet } from "@/modules/mainline/features/simulator/sections/simulator-saved-sheet";
import { SimulatorSideSection } from "@/modules/mainline/features/simulator/sections/simulator-side-section";
import { SimulatorVersusMark } from "@/modules/mainline/features/simulator/sections/simulator-versus-mark";
import { SimulatorSourceSheet } from "@/modules/mainline/features/simulator/sections/simulator-source-sheet";
import { SimulatorTopSection } from "@/modules/mainline/features/simulator/sections/simulator-top-section";
import type {
  SavedSimulatorSetup,
  SimulatorPageData,
  SimulatorSideKey,
  SimulatorSides,
} from "@/modules/mainline/features/simulator/types";
import { NameDialog } from "@/modules/mainline/shared/components/name-dialog";
import { toBattleGame } from "@/modules/reference/features/battle-estimate/domain/battle-game";
import { getBattleTraining } from "@/modules/reference/features/battle-estimate/domain/battle-training";
import {
  gameMechanics,
  resolveGameMechanics,
  supportsGameMechanic,
} from "@/modules/reference/features/games/domain/game-mechanics";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { PageBand } from "@/shared/components/page/page-band";
import { FoldSection } from "@/shared/components/surfaces/fold";

const keepFailed = "This browser couldn't keep it. Its storage may be full.";

/* What some games add to a battle, which only their own trainers use here. */
const specialMechanics = [
  { mechanic: gameMechanics.megaEvolution, name: "Mega Evolution" },
  { mechanic: gameMechanics.zMoves, name: "Z-Moves" },
  { mechanic: gameMechanics.dynamax, name: "Dynamax" },
  { mechanic: gameMechanics.terastal, name: "Terastallizing" },
];

/*
 * The Simulator: two sides from one game, each a Pokémon or a team, and how
 * often yours wins, worked out again as either changes. The setup is kept
 * in this browser as you go; Save keeps one by name to run again.
 */
export const MainlineSimulatorPage = ({
  data,
}: {
  data: SimulatorPageData;
}) => {
  const { context, sources, trainerId, versionGameSlug, versionGroups } = data;
  const { versionGroup } = context;
  const router = useRouter();
  const [, startOpening] = useTransition();
  const { change, changeWithUndo, facts, sides } = useSimulatorSetup(data);
  const { rules, specials } = useMemo(() => {
    const mechanics = resolveGameMechanics({
      gameId:
        versionGroup.games.find((game) => game.slug === versionGameSlug)?.id ??
        null,
      generationId: versionGroup.generationOrder,
      versionGroupId: versionGroup.id,
    });
    const game = toBattleGame(mechanics, versionGroup.generationOrder);

    return {
      rules: { game, training: getBattleTraining(mechanics, game) },
      specials: specialMechanics.flatMap(({ mechanic, name }) =>
        supportsGameMechanic(mechanics, mechanic) ? [name] : [],
      ),
    };
  }, [versionGameSlug, versionGroup]);
  const answer = useSimulatorAnswer(sides, facts, rules);
  const [filling, setFilling] = useState<SimulatorSideKey | null>(null);
  /* The Pokémon whose build is open, kept while its sheet slides away. */
  const [building, setBuilding] = useState<{
    index: number;
    isOpen: boolean;
    key: SimulatorSideKey;
    visit: number;
  } | null>(null);
  const [saved, setSaved] = useState(() => readSavedSetups(trainerId));
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  /* Another game's setup waiting for a yes, as this one would go. */
  const [leavingFor, setLeavingFor] = useState<{
    sides: SimulatorSides | null;
    slug: string;
  } | null>(null);
  const gameName = getGameShortName(
    versionGroup.games.find((game) => game.slug === versionGameSlug)?.name ??
      versionGroup.name,
  );
  const getGameName = (slug: string) =>
    getGameShortName(
      versionGroups
        .flatMap((group) => group.games)
        .find((game) => game.slug === slug)?.name ?? "Another game",
    );
  const savedName = suggestSetupName({ sides, versionGameSlug });

  /* Opens another game: on a setup, or on what that game opens with. */
  const openGame = (slug: string, next: SimulatorSides | null) => {
    if (next)
      writeCurrentSetup(trainerId, { sides: next, versionGameSlug: slug });

    startOpening(() => router.push(appRoutes.mainlineSimulatorGame(slug)));
  };
  const changeGame = (slug: string) => {
    /* The other version of the same games takes the setup along. */
    if (versionGroup.games.some((game) => game.slug === slug)) {
      openGame(slug, sides);
      return;
    }

    if (hasWorkToLose(sides, sources.plays, saved)) {
      setLeavingFor({ sides: null, slug });
      return;
    }

    openGame(slug, null);
  };
  const openSaved = (setup: SavedSimulatorSetup) => {
    if (setup.versionGameSlug === versionGameSlug) {
      changeWithUndo(() => setup.sides, `${setup.name} opened`);
      return;
    }

    if (hasWorkToLose(sides, sources.plays, saved)) {
      setLeavingFor({ sides: setup.sides, slug: setup.versionGameSlug });
      return;
    }

    openGame(setup.versionGameSlug, setup.sides);
  };
  const keep = (setups: SavedSimulatorSetup[]) => {
    if (!writeSavedSetups(trainerId, setups)) return keepFailed;

    setSaved(setups);

    return null;
  };
  const save = async (name: string) => {
    const message = keep(
      withSavedSetup(saved, {
        id: crypto.randomUUID(),
        name,
        savedAt: new Date().toISOString(),
        sides,
        versionGameSlug,
      }),
    );

    if (!message) toast.success(`${name} saved in this browser`);

    return message;
  };

  const renderSide = (key: SimulatorSideKey) => (
    <SimulatorSideSection
      id={`simulator-${key}`}
      sideKey={key}
      side={sides[key]}
      facts={facts}
      onChange={() => setFilling(key)}
      onOpen={(index) =>
        setBuilding((last) => ({
          index,
          isOpen: true,
          key,
          visit: (last?.visit ?? 0) + 1,
        }))
      }
      onRemove={(index) => remove(key, index)}
    />
  );
  const remove = (key: SimulatorSideKey, index: number) => {
    const pokemon = sides[key].pokemon[index];

    changeWithUndo(
      (current) => removePokemon(current, key, index),
      `${pokemon.nickname ?? facts.formById.get(pokemon.formId)?.name ?? "Pokémon"} removed`,
    );
  };
  const buildSide = building ? sides[building.key] : null;
  /* One against one has no table of matchups to fold away. */
  const hasMatchups =
    sides.yours.pokemon.length > 1 || sides.theirs.pokemon.length > 1;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageBand>
        <SimulatorTopSection
          canSave={!isEmptySetup(sides)}
          onGameChange={changeGame}
          onSave={() => setIsSaveOpen(true)}
          onShowSaved={() => setIsSavedOpen(true)}
          savedCount={saved.length}
          versionGameSlug={versionGameSlug}
          versionGroups={versionGroups}
        />
      </PageBand>

      <SimulatorVerdictSection state={answer} />

      <div className="relative grid gap-y-3 lg:grid-cols-2 lg:gap-x-14">
        {renderSide("yours")}
        <SimulatorVersusMark between />
        {renderSide("theirs")}
        <SimulatorVersusMark />
      </div>

      <SimulatorPlaysSection state={answer} />

      {answer.status === "empty" ? null : (
        <FoldSection
          id="simulator-details"
          label={
            hasMatchups ? "All matchups and what it assumes" : "What it assumes"
          }
        >
          <div className="flex flex-col gap-4 sm:gap-6">
            <SimulatorMatchupsSection state={answer} />
            <SimulatorAssumedSection
              fighters={answer.fighters}
              hasGameTrainer={sides.theirs.pokemon.some(
                (pokemon) => pokemon.opponent,
              )}
              sides={sides}
              specials={specials}
            />
          </div>
        </FoldSection>
      )}

      <SimulatorSavedSheet
        open={isSavedOpen}
        onOpenChange={setIsSavedOpen}
        getGameName={getGameName}
        setups={saved}
        onOpen={openSaved}
        onRename={(setup, name) =>
          saved.some(
            (other) =>
              other.id !== setup.id &&
              other.name.toLowerCase() === name.toLowerCase(),
          )
            ? "Another setup has that name."
            : keep(
                saved.map((other) =>
                  other.id === setup.id ? { ...other, name } : other,
                ),
              )
        }
        onDelete={(setup) =>
          keep(saved.filter((other) => other.id !== setup.id))
        }
      />

      <SimulatorSourceSheet
        context={context}
        count={filling ? sides[filling].pokemon.length : 0}
        gameName={gameName}
        sideKey={filling}
        sources={sources}
        onOpenChange={(open) => {
          if (!open) setFilling(null);
        }}
        onUseTeam={(team) => {
          if (!filling) return;

          changeWithUndo(
            (current) => putTeam(current, filling, team),
            `${team.name} on ${sideTitles[filling].toLowerCase()}`,
          );
          setFilling(null);
        }}
        onAdd={(pokemon) => {
          if (filling) {
            void change((current) => addPokemon(current, filling, pokemon));
          }
        }}
      />

      {building && buildSide?.pokemon[building.index] ? (
        <SimulatorBuildSheet
          key={building.visit}
          assumedLevel={getAssumedLevel(sides, building.key)}
          context={context}
          facts={facts}
          index={building.index}
          open={building.isOpen}
          side={buildSide}
          sideTitle={sideTitles[building.key]}
          training={rules.training}
          onClose={() => setBuilding({ ...building, isOpen: false })}
          onRemove={() => remove(building.key, building.index)}
          onSave={(changes, place) =>
            void change((current) =>
              swapPokemon(
                updatePokemon(current, building.key, building.index, changes),
                building.key,
                building.index,
                place,
              ),
            )
          }
        />
      ) : null}

      <NameDialog
        key={`${isSaveOpen}`}
        open={isSaveOpen}
        onOpenChange={setIsSaveOpen}
        title="Save setup"
        description="Kept in this browser only. A name you already used is replaced."
        label="Setup name"
        initialName={savedName}
        submitLabel="Save"
        onSubmit={save}
      />

      <ConfirmDialog
        open={leavingFor !== null}
        onOpenChange={(open) => {
          if (!open) setLeavingFor(null);
        }}
        title={`Change to ${leavingFor ? getGameName(leavingFor.slug) : "another game"}?`}
        description={`A battle keeps to one game, so this ${gameName} setup goes. Save it first to come back to it.`}
        cancelLabel="Stay here"
        confirmLabel="Change game"
        onConfirm={() => {
          if (leavingFor) openGame(leavingFor.slug, leavingFor.sides);
        }}
      />
    </div>
  );
};

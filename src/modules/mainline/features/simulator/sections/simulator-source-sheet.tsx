"use client";

import { useState } from "react";

import { matchesTeamQuery } from "@/modules/mainline/features/simulator/data/simulator-opponents";
import { newSimulatorPokemon } from "@/modules/mainline/features/simulator/data/simulator-setup";
import {
  simulatorSideSize,
  type SimulatorPokemon,
  type SimulatorSideKey,
  type SimulatorSources,
  type SimulatorSourceTeam,
} from "@/modules/mainline/features/simulator/types";
import {
  matchesPoolFilters,
  type PlannerContext,
} from "@/modules/mainline/public-simulator-sources";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { PokemonTypeFilter } from "@/modules/reference/features/pokemon/components/pokemon-type-filter";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SlotPicker } from "@/shared/components/choices/slot-picker";
import { SearchControl } from "@/shared/components/fields/search-control";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { LoadMoreTrigger } from "@/shared/components/rows/load-more-trigger";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { Button } from "@/shared/components/ui/button";

type SourceTab = "opponents" | "plans" | "plays" | "pokemon";

type SimulatorSourceSheetProps = {
  /* How many the side already holds. */
  count: number;
  context: PlannerContext;
  gameName: string;
  onAdd: (pokemon: SimulatorPokemon, name: string) => void;
  onOpenChange: (open: boolean) => void;
  onUseTeam: (team: SimulatorSourceTeam) => void;
  /* The side being filled, or null while the sheet is closed. */
  sideKey: SimulatorSideKey | null;
  sources: SimulatorSources;
};

const teamsAtOnce = 12;
const pokemonAtOnce = 48;

const searchPlaceholders: Record<SourceTab, string> = {
  opponents: "Search opponents, badges or Pokémon",
  plans: "Search your Plans",
  plays: "Search your Plays",
  pokemon: "Search Pokémon",
};

const getFirstTab = (
  sideKey: SimulatorSideKey,
  sources: SimulatorSources,
): SourceTab =>
  sideKey === "theirs" && sources.opponents.length
    ? "opponents"
    : sideKey === "yours" && sources.plays.length
      ? "plays"
      : sideKey === "yours" && sources.plans.length
        ? "plans"
        : "pokemon";

/*
 * A team to pick from: who, where from, and its Pokémon. The button takes
 * the whole team; tapping one Pokémon adds it alone.
 */
const TeamRow = ({
  isFull,
  onAdd,
  onUse,
  team,
}: {
  isFull: boolean;
  onAdd: (index: number) => void;
  onUse: () => void;
  team: SimulatorSourceTeam;
}) => (
  <li className="border-line grid gap-3 border-b py-4 first:pt-0 last:border-b-0">
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <h3 className="copy-strong text-ink wrap-anywhere">{team.name}</h3>
        <p className="text-ink-2 copy-note">{team.detail}</p>
      </div>
      <Button
        type="button"
        variant="secondary"
        aria-label={`Use team: ${team.name}, ${team.detail}`}
        onClick={onUse}
      >
        Use team
      </Button>
    </div>
    <SlotPicker
      ariaLabel={`Add one of ${team.name}'s Pokémon`}
      selected={null}
      onPick={onAdd}
      groups={[
        {
          slots: team.members.map(({ imageUrl, name, pokemon }, index) => ({
            disabledReason: isFull ? "This team is full" : undefined,
            image: { name, url: imageUrl },
            label: `Add ${name}${pokemon.level ? `, level ${pokemon.level}` : ""}`,
            mark: pokemon.level ? String(pokemon.level) : "–",
            value: index,
          })),
        },
      ]}
    />
  </li>
);

/*
 * Where a side's Pokémon come from: your Plays and Plans in this game, the
 * game's opponents, or any Pokémon it has. A whole team takes the side's
 * place and closes the sheet; single Pokémon add up while it stays open.
 */
export const SimulatorSourceSheet = ({
  context,
  count,
  gameName,
  onAdd,
  onOpenChange,
  onUseTeam,
  sideKey,
  sources,
}: SimulatorSourceSheetProps) => {
  /* The side it was last opened for, kept while it slides away. */
  const [shownSide, setShownSide] = useState<SimulatorSideKey>("yours");
  const [openedFor, setOpenedFor] = useState<SimulatorSideKey | null>(null);
  const [tab, setTab] = useState<SourceTab>("pokemon");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [visible, setVisible] = useState(teamsAtOnce);

  const startOver = (next: SourceTab) => {
    setTab(next);
    setQuery("");
    setType("");
    setVisible(next === "pokemon" ? pokemonAtOnce : teamsAtOnce);
  };

  if (sideKey !== openedFor) {
    setOpenedFor(sideKey);

    if (sideKey) {
      setShownSide(sideKey);
      startOver(getFirstTab(sideKey, sources));
    }
  }

  const isFull = count >= simulatorSideSize;
  const side = shownSide === "yours" ? "your team" : "their team";
  const search = query.trim();
  const teams =
    tab === "pokemon"
      ? []
      : sources[tab].filter(
          (team) => !search || matchesTeamQuery(team, search),
        );
  const pokemon =
    tab === "pokemon"
      ? context.pokemon.filter((one) =>
          matchesPoolFilters(one, {
            dex: "",
            fullyEvolved: false,
            query: search,
            type,
          }),
        )
      : [];
  const total = tab === "pokemon" ? pokemon.length : teams.length;
  /* Your own lists hold only this game's, so an empty one says why. */
  const emptyWords =
    search || type
      ? "Nothing matches."
      : tab === "plays"
        ? `No Play of yours in ${gameName} has a team yet.`
        : tab === "plans"
          ? `No Plan of yours is for ${gameName}.`
          : "Voydex has no opponents for this game yet.";
  const resetVisible = () =>
    setVisible(tab === "pokemon" ? pokemonAtOnce : teamsAtOnce);

  return (
    <OverlaySheet
      open={sideKey !== null}
      onOpenChange={onOpenChange}
      size="lg"
      tall
      title={shownSide === "yours" ? "Choose your team" : "Choose their team"}
      description={`Everything here is from ${gameName}, as a battle keeps to one game`}
      toolbar={
        <div className="grid gap-3">
          <SegmentedControl
            ariaLabel="Where from"
            fullWidth
            size="sm"
            variant="segment"
            value={tab}
            onValueChange={startOver}
            options={[
              { label: "Plays", value: "plays" },
              { label: "Plans", value: "plans" },
              { label: "Opponents", value: "opponents" },
              { label: "Pokémon", value: "pokemon" },
            ]}
          />
          <SearchControl
            id="simulator-source-search"
            ariaLabel={searchPlaceholders[tab]}
            placeholder={searchPlaceholders[tab]}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              resetVisible();
            }}
          />
        </div>
      }
      footer={
        <>
          <p role="status" className="text-ink-2 copy-note mr-auto">
            {isFull
              ? `Full: ${count} on ${side}`
              : `${count} of ${simulatorSideSize} on ${side}`}
          </p>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </>
      }
    >
      {tab === "pokemon" ? (
        <div className="grid gap-4">
          <PokemonTypeFilter
            types={context.types}
            value={type}
            onValueChange={(next) => {
              setType(next);
              resetVisible();
            }}
          />
          <ul className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-5">
            {pokemon.slice(0, visible).map((one) => {
              const [firstType] = one.types;

              return (
                <li key={one.formId} className="min-w-0">
                  <button
                    type="button"
                    disabled={isFull}
                    aria-label={`Add ${one.name}`}
                    onClick={() => onAdd(newSimulatorPokemon(one), one.name)}
                    style={getPokemonTypeCssVariables(
                      firstType && isPokemonTypeSlug(firstType.slug)
                        ? firstType.slug
                        : null,
                    )}
                    className="focus-ring block h-full w-full rounded-lg disabled:opacity-50"
                  >
                    <PokemonCard
                      size="sm"
                      imageAlt=""
                      imageUrl={one.imageUrl}
                      name={one.name}
                      types={one.types}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <ul>
          {teams.slice(0, visible).map((team) => (
            <TeamRow
              key={team.key}
              team={team}
              isFull={isFull}
              onUse={() => onUseTeam(team)}
              onAdd={(index) =>
                onAdd(team.members[index].pokemon, team.members[index].name)
              }
            />
          ))}
        </ul>
      )}
      {total ? null : <EmptyState variant="bare" title={emptyWords} />}
      {visible < total ? (
        <LoadMoreTrigger
          label="Show more"
          onLoadMore={() =>
            setVisible(
              (current) =>
                current + (tab === "pokemon" ? pokemonAtOnce : teamsAtOnce),
            )
          }
        />
      ) : null}
    </OverlaySheet>
  );
};

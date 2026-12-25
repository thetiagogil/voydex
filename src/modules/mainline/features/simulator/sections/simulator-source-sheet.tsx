"use client";

import { useState } from "react";

import {
  groupTeams,
  matchesTeamQuery,
  splitChoiceLabels,
} from "@/modules/mainline/features/simulator/data/simulator-opponents";
import { newSimulatorPokemon } from "@/modules/mainline/features/simulator/data/simulator-setup";
import {
  simulatorSideSize,
  type SimulatorFacts,
  type SimulatorPokemon,
  type SimulatorSideKey,
  type SimulatorSources,
  type SimulatorSourceTeam,
} from "@/modules/mainline/features/simulator/types";
import {
  matchesPoolFilters,
  type PlannerContext,
} from "@/modules/mainline/public-simulator-sources";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { cn } from "@/shared/utils/cn";
import { PokemonTypeFilter } from "@/modules/reference/features/pokemon/components/pokemon-type-filter";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SlotPicker } from "@/shared/components/choices/slot-picker";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { LoadMoreTrigger } from "@/shared/components/rows/load-more-trigger";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { Button } from "@/shared/components/ui/button";

type SourceTab = "opponents" | "plans" | "plays" | "pokemon";

type SimulatorSourceSheetProps = {
  /* How many the side already holds. */
  count: number;
  context: PlannerContext;
  facts: SimulatorFacts;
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

/* The longest a choice's words can be to sit side by side in a row. */
const shortChoice = 12;

/*
 * Which of a battle's teams the row shows, where it depends on something
 * you did: your starter side by side, a longer condition in a select.
 */
const TeamChoice = ({
  onPick,
  picked,
  teams,
}: {
  onPick: (label: string) => void;
  picked: SimulatorSourceTeam;
  teams: SimulatorSourceTeam[];
}) => {
  const labels = teams.map((team) => team.choice?.label ?? "");
  const { lead, rest } = splitChoiceLabels(labels);
  const value = picked.choice?.label ?? "";
  const ariaLabel = `Which team of ${picked.name}'s`;

  return rest.every((words) => words.length <= shortChoice) ? (
    <div className="flex flex-wrap items-center gap-2">
      <span aria-hidden className="text-ink-2 copy-note">
        {lead}
      </span>
      <SegmentedControl
        ariaLabel={ariaLabel}
        size="sm"
        variant="segment"
        value={value}
        onValueChange={onPick}
        options={labels.map((label, index) => ({
          label: rest[index],
          value: label,
        }))}
      />
    </div>
  ) : (
    <SelectControl
      ariaLabel={ariaLabel}
      size="sm"
      placeholder="Which team"
      value={value}
      onValueChange={onPick}
      options={labels.map((label) => ({ label, value: label }))}
    />
  );
};

/*
 * A battle or a team of yours to pick from: who, where from, and its
 * Pokémon with their levels. The button takes the whole team; tapping one
 * Pokémon adds it alone. A battle whose team depends on something you did
 * is one row, with the choice over its Pokémon.
 */
/* MOCK: which look the rows wear, from ?rows=A|B|C. */
const getRowsLook = () =>
  typeof window === "undefined"
    ? null
    : (new URLSearchParams(window.location.search).get("rows") ??
      window.localStorage.getItem("zz-rows"));

const TeamRow = ({
  facts,
  typesOf,
  isFull,
  onAdd,
  onPick,
  onUse,
  picked,
  teams,
}: {
  facts: SimulatorFacts;
  typesOf: (formId: number) => { name: string; slug: string }[];
  isFull: boolean;
  onAdd: (team: SimulatorSourceTeam, index: number) => void;
  onPick: (label: string) => void;
  onUse: (team: SimulatorSourceTeam) => void;
  picked: SimulatorSourceTeam;
  teams: SimulatorSourceTeam[];
}) => {
  const look = getRowsLook();
  const face = picked.face;
  const levels = picked.members.flatMap(({ pokemon }) => pokemon.level ?? []);
  const levelWords = levels.length
    ? Math.min(...levels) === Math.max(...levels)
      ? `Lv. ${levels[0]}`
      : `Lv. ${Math.min(...levels)} to ${Math.max(...levels)}`
    : null;
  const discs = (
    <ul className="flex flex-wrap gap-x-3 gap-y-2">
      {picked.members.map(({ imageUrl, name, pokemon }, index) => (
        <li key={index}>
          <button
            type="button"
            disabled={isFull}
            aria-label={`Add ${name}${pokemon.level ? `, Lv. ${pokemon.level}` : ""}`}
            onClick={() => onAdd(picked, index)}
            className="focus-ring grid w-14 justify-items-center gap-1 rounded-2xl transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            <PokemonAvatar
              decorative
              className="w-full"
              imageUrl={imageUrl}
              name={name}
              noTip="covered"
              typeSlugs={typesOf(pokemon.formId).map((type) => type.slug)}
            />
            <span className="text-ink-2 copy-mark tabular-nums">
              {pokemon.level ? `Lv. ${pokemon.level}` : "–"}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
  const cards = (
    <ul className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-6">
      {picked.members.map(({ imageUrl, name, pokemon }, index) => {
        const types = typesOf(pokemon.formId);

        return (
          <li key={index} className="min-w-0">
            <button
              type="button"
              disabled={isFull}
              aria-label={`Add ${name}${pokemon.level ? `, Lv. ${pokemon.level}` : ""}`}
              onClick={() => onAdd(picked, index)}
              style={getPokemonTypeCssVariables(
                types[0] && isPokemonTypeSlug(types[0].slug)
                  ? types[0].slug
                  : null,
              )}
              className="focus-ring block h-full w-full rounded-lg disabled:opacity-50"
            >
              <PokemonCard
                size="sm"
                imageAlt=""
                imageUrl={imageUrl}
                name={name}
                number={pokemon.level ? `Lv. ${pokemon.level}` : undefined}
                types={types}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );

  return look ? (
    <li
      className={cn(
        "grid gap-3",
        look === "C"
          ? "plain-card mb-3 rounded-lg p-4"
          : "border-line border-b py-4 first:pt-0 last:border-b-0",
      )}
    >
      <div className="flex items-center gap-3">
        {look === "C" && face ? (
          <OpponentAvatar
            ace={
              face.isTrainer
                ? null
                : {
                    imageUrl: picked.members[0]?.imageUrl ?? null,
                    name: picked.members[0]?.name ?? picked.name,
                    typeSlugs: typesOf(
                      picked.members[0]?.pokemon.formId ?? 0,
                    ).map((type) => type.slug),
                  }
            }
            className="size-12"
            decorative
            isTrainer={face.isTrainer}
            name={picked.name}
            portraitUrl={face.portraitUrl}
            typeSlug={
              face.typeId === null
                ? null
                : (facts.typeSlugById.get(face.typeId) ?? null)
            }
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="copy-strong text-ink wrap-anywhere">{picked.name}</h3>
          <p className="text-ink-2 copy-note">
            {look === "C" && levelWords && face
              ? `${picked.detail}, ${levelWords}`
              : picked.detail}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          aria-label={`Use team: ${[picked.name, picked.detail, picked.choice?.label].filter(Boolean).join(", ")}`}
          onClick={() => onUse(picked)}
        >
          Use team
        </Button>
      </div>
      {teams.length > 1 ? (
        <TeamChoice teams={teams} picked={picked} onPick={onPick} />
      ) : null}
      {look === "B" ? cards : discs}
    </li>
  ) : (
    <li className="border-line grid gap-3 border-b py-4 first:pt-0 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="copy-strong text-ink wrap-anywhere">{picked.name}</h3>
          <p className="text-ink-2 copy-note">{picked.detail}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          aria-label={`Use team: ${[picked.name, picked.detail, picked.choice?.label].filter(Boolean).join(", ")}`}
          onClick={() => onUse(picked)}
        >
          Use team
        </Button>
      </div>
      {teams.length > 1 ? (
        <TeamChoice teams={teams} picked={picked} onPick={onPick} />
      ) : null}
      <SlotPicker
        ariaLabel={`Add one of ${picked.name}'s Pokémon`}
        selected={null}
        onPick={(index) => onAdd(picked, index)}
        groups={[
          {
            slots: picked.members.map(({ imageUrl, name, pokemon }, index) => ({
              disabledReason: isFull ? "This team is full" : undefined,
              image: { name, url: imageUrl },
              /* The words it shows are in its name, as speech control goes by them. */
              label: `Add ${name}${pokemon.level ? `, Lv. ${pokemon.level}` : ""}`,
              mark: pokemon.level ? `Lv. ${pokemon.level}` : "–",
              value: index,
            })),
          },
        ]}
      />
    </li>
  );
};

/*
 * Where a side's Pokémon come from: your Plays and Plans in this game, the
 * game's opponents, or any Pokémon it has. A whole team takes the side's
 * place and closes the sheet; single Pokémon add up while it stays open.
 */
export const SimulatorSourceSheet = ({
  facts,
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
  /* What you said you did, kept for every battle that asks the same. */
  const [choices, setChoices] = useState<string[]>([]);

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
  /* MOCK: types from the Planner's pool, then the setup's own. */
  const poolTypes = new Map(
    context.pokemon.map((one) => [one.formId, one.types]),
  );
  const typesOf = (formId: number) =>
    poolTypes.get(formId) ?? facts.formById.get(formId)?.types ?? [];
  const side = shownSide === "yours" ? "your team" : "their team";
  const search = query.trim();
  const teams =
    tab === "pokemon"
      ? []
      : groupTeams(
          sources[tab].filter(
            (team) => !search || matchesTeamQuery(team, search),
          ),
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
          {teams.slice(0, visible).map((row) => (
            <TeamRow
              facts={facts}
              typesOf={typesOf}
              key={row[0].key}
              teams={row}
              picked={
                row.find((team) =>
                  choices.includes(team.choice?.label ?? ""),
                ) ?? row[0]
              }
              isFull={isFull}
              onPick={(label) =>
                setChoices((current) => [
                  ...current.filter((one) =>
                    row.every((team) => team.choice?.label !== one),
                  ),
                  label,
                ])
              }
              onUse={onUseTeam}
              onAdd={(team, index) =>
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

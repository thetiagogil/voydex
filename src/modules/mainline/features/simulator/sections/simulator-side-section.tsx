"use client";

import { useRef } from "react";

import { tourTarget } from "@/config/tour";
import { getSimulatorName } from "@/modules/mainline/features/simulator/data/simulator-battle";
import {
  sideColours,
  sideTitles,
} from "@/modules/mainline/features/simulator/data/simulator-sides";
import type {
  SimulatorFacts,
  SimulatorSide,
  SimulatorSideKey,
} from "@/modules/mainline/features/simulator/types";
import { simulatorSideSize } from "@/modules/mainline/features/simulator/types";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import { CornerRemoveButton } from "@/shared/components/actions/corner-remove-button";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

type SimulatorSideSectionProps = {
  facts: SimulatorFacts;
  id: string;
  onChange: () => void;
  onOpen: (index: number) => void;
  onRemove: (index: number) => void;
  side: SimulatorSide;
  sideKey: SimulatorSideKey;
};

/*
 * One team of the battle, in its colour (yours blue, theirs red) so the two
 * are told apart at a glance: its title, one button that changes it, then
 * its Pokémon as the cards every team wears, in the order they come out,
 * and one open slot that adds the next. A card opens its build. Its level
 * shows only where it is known. Taking one away leaves the keyboard on the
 * button that changes the team.
 */
export const SimulatorSideSection = ({
  facts,
  id,
  onChange,
  onOpen,
  onRemove,
  side,
  sideKey,
}: SimulatorSideSectionProps) => {
  const count = side.pokemon.length;
  const title = sideTitles[sideKey];
  const label = title.toLowerCase();
  const changeRef = useRef<HTMLButtonElement>(null);

  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-3"
      {...(sideKey === "yours"
        ? tourTarget("simulator-yours")
        : tourTarget("simulator-theirs"))}
    >
      <div className="flex min-h-9 items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2">
          <h2
            id={id}
            className={cn(
              "title-card shrink-0",
              sideKey === "yours"
                ? "text-side-yours-ink"
                : "text-side-theirs-ink",
            )}
          >
            {title}
          </h2>
          <span className="text-ink-2 copy-note truncate">
            {side.name ??
              (count ? `${count} of ${simulatorSideSize}` : "Nobody yet")}
          </span>
        </div>
        <Button
          ref={changeRef}
          type="button"
          variant="secondary"
          aria-label={`${count ? "Change" : "Choose"} ${label}`}
          onClick={onChange}
        >
          {count ? "Change" : "Choose"}
        </Button>
      </div>
      <ol className="grid grid-cols-3 gap-3 sm:gap-4">
        {side.pokemon.map((pokemon, index) => {
          const form = facts.formById.get(pokemon.formId);

          if (!form) return null;

          const name = getSimulatorName(pokemon, form);

          return (
            <li
              key={`${pokemon.formId}-${index}`}
              className="group/removable relative min-w-0 rounded-lg"
            >
              <PokemonCollectorCard
                size="lg"
                colour={sideColours[sideKey]}
                imageUrl={form.imageUrl}
                name={pokemon.nickname ?? form.speciesName}
                nameReadAs={name}
                level={pokemon.level}
                types={form.types}
                tilt={false}
                detail={`number ${index + 1} on ${label}. Edit its build`}
                onClick={() => onOpen(index)}
              />
              <CornerRemoveButton
                label={`Remove ${name} from ${label}`}
                onClick={() => {
                  onRemove(index);
                  changeRef.current?.focus();
                }}
              />
            </li>
          );
        })}
        {count < simulatorSideSize ? (
          <li className="min-w-0">
            <PokemonEmptySlot
              label={`Add a Pokémon to ${label}`}
              ring
              text={count ? "Add" : "Add a Pokémon"}
              onClick={onChange}
            />
          </li>
        ) : null}
      </ol>
    </section>
  );
};

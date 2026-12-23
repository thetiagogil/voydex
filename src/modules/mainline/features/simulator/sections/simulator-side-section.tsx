"use client";

import { useRef } from "react";

import type {
  SimulatorFacts,
  SimulatorSide,
} from "@/modules/mainline/features/simulator/types";
import { simulatorSideSize } from "@/modules/mainline/features/simulator/types";
import { getSimulatorName } from "@/modules/mainline/features/simulator/data/simulator-battle";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import { CornerRemoveButton } from "@/shared/components/actions/corner-remove-button";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";

type SimulatorSideSectionProps = {
  facts: SimulatorFacts;
  id: string;
  onAdd: () => void;
  onClear: () => void;
  onOpen: (index: number) => void;
  onRemove: (index: number) => void;
  side: SimulatorSide;
  title: string;
};

/*
 * One side of the battle: its Pokémon as the cards every team wears, in the
 * order they come out, then one open slot that adds the next. A card opens
 * its build. Its level shows only where it is known. Taking one away, or all,
 * leaves the keyboard on the button that adds.
 */
export const SimulatorSideSection = ({
  facts,
  id,
  onAdd,
  onClear,
  onOpen,
  onRemove,
  side,
  title,
}: SimulatorSideSectionProps) => {
  const count = side.pokemon.length;
  const label = title.toLowerCase();
  const addRef = useRef<HTMLButtonElement>(null);

  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
      <div className="flex min-h-9 items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2">
          <h2 id={id} className="title-card shrink-0">
            {title}
          </h2>
          <span className="text-ink-2 copy-note truncate">
            {side.name ??
              (count ? `${count} of ${simulatorSideSize}` : "Nobody yet")}
          </span>
        </div>
        {count ? (
          <IconTip
            label={`Clear ${label}`}
            trigger={
              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label={`Clear ${label}`}
                onClick={() => {
                  onClear();
                  addRef.current?.focus();
                }}
              >
                <AppIcon icon={appIcons.actions.clearAll} />
              </Button>
            }
          />
        ) : null}
        <Button ref={addRef} type="button" variant="secondary" onClick={onAdd}>
          <AppIcon icon={appIcons.actions.create} inline="start" />
          {count ? "Add or change" : "Pick a team"}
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
                  addRef.current?.focus();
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
              onClick={onAdd}
            />
          </li>
        ) : null}
      </ol>
    </section>
  );
};

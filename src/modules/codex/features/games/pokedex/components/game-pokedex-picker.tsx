"use client";

import { useRouter } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { codexHeadPickerTriggerClassName } from "@/modules/codex/shared/components/codex-head";
import { getPokedexShortName } from "@/modules/codex/shared/utils/game-names";
import { formatPokedexName } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import type { GamePokedexData } from "@/modules/reference/types";
import { SelectControl } from "@/shared/components/select-control";

type GamePokedexPickerProps = {
  data: GamePokedexData;
};

/*
 * A phone's last step of a game Pokédex's path: the Pokédex's name, which
 * opens the games' other Pokédexes (Galar, Isle of Armor, Crown Tundra),
 * each with how many Pokémon it lists, as the game's name does on a game's
 * page. From 768px the head's switch does this.
 */
export const GamePokedexPicker = ({ data }: GamePokedexPickerProps) => {
  const router = useRouter();
  const label = formatPokedexName(data.pokedex.name);

  return (
    <SelectControl
      ariaLabel={`Choose another Pokédex. Now showing the ${label}`}
      className={codexHeadPickerTriggerClassName}
      options={data.pokedexes.map((pokedex) => {
        const count = data.pokemonCountByPokedexId[pokedex.id];

        return {
          description:
            count === undefined
              ? undefined
              : `${count.toLocaleString()} Pokémon`,
          label: getPokedexShortName(formatPokedexName(pokedex.name)),
          value: pokedex.slug,
        };
      })}
      placeholder={label}
      triggerContent={<span className="truncate">{label}</span>}
      value={data.pokedex.slug}
      variant="ghost"
      onValueChange={(slug) => {
        if (slug !== data.pokedex.slug) {
          router.push(
            appRoutes.codexVersionGroupPokedex(data.versionGroup.slug, slug),
          );
        }
      }}
    />
  );
};

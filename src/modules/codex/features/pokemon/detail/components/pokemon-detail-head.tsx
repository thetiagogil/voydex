"use client";

import { useRouter } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { PokemonDetailSpeciesSelector } from "@/modules/codex/features/pokemon/detail/components/species-selector/pokemon-detail-species-selector";
import { CodexGenerationPills } from "@/modules/codex/shared/components/codex-generation-pills";
import {
  CodexHead,
  codexHeadPickerTriggerClassName,
} from "@/modules/codex/shared/components/codex-head";
import type { SegmentedControlOption } from "@/shared/components/segmented-control";
import { SelectControl } from "@/shared/components/select-control";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type PokemonDetailHeadProps = {
  activePokemon: {
    name: string;
    slug: string;
  };
  activeVersionGroupSlug: string;
  /* The games of the generation the entry covers, as in "Sword and Shield". */
  gameNames: string[];
  /* Each generation's games by its slug, for a phone's menu. */
  generationGameNames: Record<string, string>;
  generationOptions: SegmentedControlOption<string>[];
  generationSlug: string;
};

/*
 * v3's Codex head: the path back to Pokémon, ending in the Pokémon's name
 * (it opens the picker), and the generation pills on the right, level with
 * the path. The entry reads by generation; under the pills, in quiet text
 * with a hairline between each, the games of it the Pokémon (or this form)
 * is in, so a form found in one game
 * only (Hisuian Arcanine in Legends: Arceus) says so. A phone has no room
 * for nine pills in a line, and a row that scrolls sideways hides most of
 * them: there the generation is the path's last step, a menu read as the
 * Pokémon's name is, each generation with the games it is found in under
 * its name.
 */
export const PokemonDetailHead = ({
  activePokemon,
  activeVersionGroupSlug,
  gameNames,
  generationGameNames,
  generationOptions,
  generationSlug,
}: PokemonDetailHeadProps) => {
  const isPhone = useIsMobile();
  const router = useRouter();
  const speciesPicker = (
    <PokemonDetailSpeciesSelector
      activePokemon={activePokemon}
      activeVersionGroupSlug={activeVersionGroupSlug}
    />
  );
  const trail = [{ href: appRoutes.codexPokemon, label: "Pokémon" }];

  if (isPhone) {
    const generationLabel = `Generation ${
      generationOptions.find((option) => option.value === generationSlug)
        ?.label ?? ""
    }`;

    /*
     * The generation is the path's last step, read as the Pokémon's name
     * beside it: a link with a chevron, never a field that outweighs it.
     */
    return (
      <CodexHead
        trail={trail}
        trailEnd={[
          speciesPicker,
          <SelectControl
            key="generation"
            ariaLabel={`Choose another generation. Now showing ${generationLabel}`}
            className={codexHeadPickerTriggerClassName}
            placeholder={generationLabel}
            triggerContent={<span className="truncate">{generationLabel}</span>}
            value={generationSlug}
            variant="ghost"
            options={generationOptions.map((option) => ({
              /*
               * The open generation names the games this form is in, as the
               * line under a computer's pills does (Hisuian Arcanine:
               * Legends: Arceus only).
               */
              description: option.disabled
                ? "Not in these games"
                : option.value === generationSlug && gameNames.length
                  ? gameNames.join(", ")
                  : generationGameNames[option.value],
              disabled: option.disabled,
              label: `Generation ${option.label}`,
              value: option.value,
            }))}
            onValueChange={(slug) => {
              const picked = generationOptions.find(
                (option) => option.value === slug,
              );

              if (picked?.href && slug !== generationSlug) {
                router.push(picked.href, { scroll: false });
              }
            }}
          />,
        ]}
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 lg:items-start">
      <div className="min-w-0">
        <CodexHead trail={trail} trailEnd={speciesPicker} />
      </div>
      <div className="flex w-full min-w-0 flex-col gap-2 md:ml-auto md:w-auto md:items-end lg:pt-3.5">
        <CodexGenerationPills
          options={generationOptions}
          selectedTone="strong"
          value={generationSlug}
        />
        {gameNames.length ? (
          <p className="copy-meta text-ink-3 flex items-start gap-2 leading-5 md:justify-end">
            {/* The games speak for themselves; "In" stays for screen readers. */}
            <span className="sr-only">In</span>
            {/*
             * Each game leads with its hairline, and the list sits a
             * hairline's space left of its clip, so no line, first or
             * wrapped, ever starts with one.
             */}
            <span className="min-w-0 overflow-hidden">
              <span className="-ml-2.25 flex flex-wrap gap-x-2 gap-y-0.5 md:justify-end">
                {gameNames.map((gameName) => (
                  <span
                    key={gameName}
                    className="inline-flex items-center gap-2"
                  >
                    <span aria-hidden className="bg-ink-3/45 h-3.5 w-px" />
                    {gameName}
                  </span>
                ))}
              </span>
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
};

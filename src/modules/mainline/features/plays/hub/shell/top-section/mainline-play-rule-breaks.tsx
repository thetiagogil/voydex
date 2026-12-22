"use client";

import { useState } from "react";
import { Link } from "@/shared/components/actions/link";

import { appRoutes } from "@/config/routes";
import type {
  RuleBreaker,
  RuleBreaks,
} from "@/modules/mainline/features/plays/shared/data/rule-checks";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { PlayHeaderBadgeButton } from "@/modules/mainline/features/plays/hub/shell/top-section/play-header-badge-button";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { Button } from "@/shared/components/ui/button";
import { RuleWarningText } from "@/modules/mainline/features/plays/shared/components/rule-warning-text";
import { Card } from "@/shared/components/ui/card";

const formatRuleCount = (count: number) =>
  `${count} ${count === 1 ? "rule" : "rules"} broken`;

/* "Monotype", "Monotype and Shiny only", "Monotype, Nickname everything and Shiny only". */
const listNames = (names: string[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : (names[0] ?? "");

/*
 * One Pokémon that breaks the rules: its art on its type's tint, its name,
 * and each rule it breaks with why, its warning mark centred on the line's
 * first row. The whole card opens that Pokémon on the Team page; its
 * picture and its name open its tip under the pointer, the rest of the card
 * none. A link in a reason (No Pokémon reuse's Plays) sits above it.
 */
const RuleBreakerRow = ({
  breaker,
  onNavigate,
  playId,
}: {
  breaker: RuleBreaker;
  onNavigate: () => void;
  playId: string;
}) => {
  const [firstType] = breaker.pokemon.typeSlugs;
  const href = appRoutes.mainlinePlayTeamPokemon(playId, breaker.playPokemonId);

  return (
    <li>
      <Card
        size="sm"
        variant="interactive"
        style={getPokemonTypeCssVariables(
          firstType && isPokemonTypeSlug(firstType) ? firstType : null,
        )}
        className="relative flex-row items-center gap-4"
      >
        {/*
         * Above the card's link, so it opens its tip; a click on it still
         * opens the Pokémon, and the name's link is the one read and reached.
         */}
        <PokemonTip
          pokemon={breaker.pokemon}
          trigger={
            <Link
              href={href}
              onClick={onNavigate}
              aria-hidden
              tabIndex={-1}
              className="relative z-10 shrink-0 rounded-full"
            >
              <PokemonAvatar
                className="size-16"
                decorative
                imageUrl={breaker.pokemon.imageUrl}
                name={breaker.pokemon.name}
                noTip="covered"
                typeSlugs={breaker.pokemon.typeSlugs}
              />
            </Link>
          }
        />
        <span className="grid min-w-0 flex-1 gap-1">
          <Link
            href={href}
            onClick={onNavigate}
            data-slot="card-open"
            className="font-display text-18 truncate leading-tight font-semibold outline-none after:absolute after:inset-0 after:content-['']"
          >
            {/* Its words alone open the tip, not the cover it draws. */}
            <PokemonTip
              pokemon={breaker.pokemon}
              trigger={<span className="relative z-10">{breaker.name}</span>}
            />
          </Link>
          <ul className="text-warn-ink copy-note grid gap-1">
            {breaker.warnings.map((warning) => (
              <li key={warning.key} className="flex gap-1.5">
                <span className="flex h-lh shrink-0 items-center">
                  <AppIcon icon={appIcons.status.warning} size="md" />
                </span>
                <span>
                  <span className="font-extrabold">{warning.ruleName}:</span>{" "}
                  <RuleWarningText warning={warning} />
                </span>
              </li>
            ))}
          </ul>
        </span>
        <AppIcon icon={appIcons.actions.next} className="text-ink-3 shrink-0" />
      </Card>
    </li>
  );
};

/*
 * The head's chip when the team breaks the Play's own rules, counting the
 * rules broken: white like the status, its words in amber. It opens a sheet
 * of the Pokémon that break them, each a way to it on the Team page. No rule
 * broken, no chip.
 */
export const MainlinePlayRuleBreaks = ({
  playId,
  ruleBreaks,
}: {
  playId: string;
  ruleBreaks: RuleBreaks;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!ruleBreaks.ruleNames.length) {
    return null;
  }

  const label = formatRuleCount(ruleBreaks.ruleNames.length);
  const close = () => setIsOpen(false);

  return (
    <>
      <PlayHeaderBadgeButton
        tone="warn"
        dot={false}
        onClick={() => setIsOpen(true)}
      >
        <AppIcon icon={appIcons.status.warning} />
        {label}
      </PlayHeaderBadgeButton>
      <OverlaySheet
        open={isOpen}
        onOpenChange={setIsOpen}
        title={label}
        description={`${listNames(ruleBreaks.ruleNames)}. ${
          ruleBreaks.pokemon.length === 1
            ? "One Pokémon on your team breaks"
            : `${ruleBreaks.pokemon.length} Pokémon on your team break`
        } ${ruleBreaks.ruleNames.length === 1 ? "it" : "them"}.`}
        size="sm"
        bodyClassName="grid content-start gap-6"
        footer={
          <>
            {/* Settings changes the rules; Team changes the Pokémon. */}
            <Button
              variant="secondary"
              nativeButton={false}
              className="flex-1 sm:ml-auto sm:flex-none"
              render={
                <Link
                  href={appRoutes.mainlinePlaySettings(playId)}
                  onClick={close}
                />
              }
            >
              Open Settings
            </Button>
            <Button
              nativeButton={false}
              className="flex-1 sm:flex-none"
              render={
                <Link
                  href={appRoutes.mainlinePlayTeam(playId)}
                  onClick={close}
                />
              }
            >
              Open Team
            </Button>
          </>
        }
      >
        <ul className="grid gap-3">
          {ruleBreaks.pokemon.map((breaker) => (
            <RuleBreakerRow
              key={breaker.playPokemonId}
              breaker={breaker}
              onNavigate={close}
              playId={playId}
            />
          ))}
        </ul>
      </OverlaySheet>
    </>
  );
};

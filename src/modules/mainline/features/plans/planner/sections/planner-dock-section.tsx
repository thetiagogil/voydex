"use client";

import { tourTarget } from "@/config/tour";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import { CornerBubble } from "@/shared/components/labels/corner-bubble";
import { TextLink } from "@/shared/components/actions/text-link";

import type { PlannerSlots } from "@/modules/mainline/features/plans/planner/client/use-planner-team";
import {
  getWorstIssueFor,
  type PlanIssue,
} from "@/modules/mainline/features/plans/planner/data/plan-build-check";
import type { PlanRandomMode } from "@/modules/mainline/features/plans/planner/data/plan-random-team";
import type { PlanTeamTip } from "@/modules/mainline/features/plans/planner/data/plan-team-analysis";
import type { PlannerPokemon } from "@/modules/mainline/features/plans/types";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { CornerRemoveButton } from "@/shared/components/actions/corner-remove-button";
import { Button } from "@/shared/components/ui/button";
import { IconTip } from "@/shared/components/tips/icon-tip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import {
  slotDragSourceClassName,
  useSlotDrag,
} from "@/shared/hooks/use-slot-drag";
import { getPlannerFormTip } from "@/modules/mainline/features/plans/planner/data/planner-pool-model";
import { cardTiltClassName, cardTiltHandlers } from "@/shared/utils/card-tilt";
import { cn } from "@/shared/utils/cn";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { TipBody, TipCard, TipHead } from "@/shared/components/tips/tip-parts";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { toFormNameTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";

/* The tip's mark on the band: its tint in a white band, as a corner mark. */
const TipMark = ({ tone }: { tone: PlanTeamTip["tone"] }) => (
  <span
    aria-hidden
    className={cn(
      "bubble grid size-6 shrink-0 place-items-center rounded-full",
      tipToneClassNames[tone],
    )}
  >
    <AppIcon
      icon={
        tone === "good"
          ? appIcons.status.active
          : tone === "idle"
            ? appIcons.product.activity
            : appIcons.status.warning
      }
      size="sm"
    />
  </span>
);

export const randomModeLabels: Record<
  PlanRandomMode,
  { description: string; label: string }
> = {
  all: { description: "Replaces all six", label: "Random team" },
  empty: {
    description: "Keeps the Pokémon you picked",
    label: "Fill empty slots",
  },
  filtered: {
    description: "Uses your search and type filter",
    label: "Random from filters",
  },
};

type PlannerDockSectionProps = {
  byId: Map<number, PlannerPokemon>;
  issues: PlanIssue[];
  /* A locked Plan reads its team without Random or Clear. */
  locked?: boolean;
  onClear: () => void;
  onMove: (from: number, to: number) => void;
  onOpenCheck: () => void;
  onOpenSlot: (index: number) => void;
  onPlace: (index: number) => void;
  onCancelReplace: () => void;
  /* Random team, in one of its modes. */
  onRandom: (mode: PlanRandomMode) => void;
  onRemove: (index: number) => void;
  /* The Pokémon waiting for a slot when the team is full. */
  replacing: PlannerPokemon | null;
  slots: PlannerSlots;
  tip: PlanTeamTip;
};

const tipToneClassNames: Record<PlanTeamTip["tone"], string> = {
  good: "bg-ok-soft text-ok-deep",
  idle: "bg-surface-2 text-ink-2",
  watch: "bg-warn-soft text-warn-ink",
  warn: "bg-warn-soft text-warn-ink",
};

/*
 * v3 `.dock`, on the Planner's band: the six slots of the Plan's team, as
 * the Play roster's cards (the art large, its name, a flag
 * when it needs something; an open slot just says Empty). Each
 * opens its slot sheet, can be dragged onto another slot to swap and removed
 * with Undo. Over it: the dice (Random team, Fill empty slots or Random from filters) and Clear (not on a locked Plan); under it the
 * one tip that matters most, with Team check for the rest.
 */
export const PlannerDockSection = ({
  byId,
  issues,
  locked = false,
  onCancelReplace,
  onClear,
  onMove,
  onOpenCheck,
  onOpenSlot,
  onPlace,
  onRandom,
  onRemove,
  replacing,
  slots,
  tip,
}: PlannerDockSectionProps) => {
  /* Phones move a slot from its sheet's Move instead of a drag. */
  const isPhone = useIsMobile();
  const drag = useSlotDrag<number, number>({ onDrop: onMove });
  const filled = slots.filter(Boolean).length;

  return (
    <section aria-labelledby="planner-team" className="flex flex-col gap-3">
      {replacing ? (
        <div className="flex flex-wrap items-center gap-3">
          <PokemonTip
            pokemon={{
              imageUrl: replacing.imageUrl,
              name: replacing.name,
              typeSlugs: replacing.types.map((type) => type.slug),
            }}
            trigger={
              <span className="inline-flex">
                <FallbackImage
                  src={replacing.imageUrl}
                  name={replacing.name}
                  fallback="badge"
                  className="size-10"
                />
              </span>
            }
          />
          <p
            id="planner-team"
            role="status"
            className="text-ink copy-body mr-auto"
          >
            <b className="font-extrabold">Team is full.</b> Tap the Pokémon{" "}
            {replacing.name} should replace.
          </p>
          <Button type="button" variant="secondary" onClick={onCancelReplace}>
            Cancel
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id="planner-team" className="title-card">
            Your team
          </h2>
          <span className="text-ink-3 copy-note tabular-nums">
            {filled} of 6
          </span>
          {locked ? null : (
            <div className="flex items-center gap-1 max-sm:w-full sm:ml-auto sm:gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      aria-label="Random team"
                      {...tourTarget("planner-random")}
                    />
                  }
                >
                  <AppIcon icon={appIcons.actions.random} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  {(Object.keys(randomModeLabels) as PlanRandomMode[]).map(
                    (mode) => (
                      <DropdownMenuItem
                        key={mode}
                        onClick={() => onRandom(mode)}
                      >
                        <span className="min-w-0">
                          <span className="block">
                            {randomModeLabels[mode].label}
                          </span>
                          <span className="text-ink-3 copy-meta block">
                            {randomModeLabels[mode].description}
                          </span>
                        </span>
                      </DropdownMenuItem>
                    ),
                  )}
                  <DropdownMenuSeparator />
                  <p className="text-ink-3 copy-meta flex gap-2 px-2 py-1.5">
                    <AppIcon
                      icon={appIcons.status.info}
                      size="sm"
                      className="icon-first-line shrink-0"
                    />
                    Never repeats a Pokémon or its evolution line.
                  </p>
                </DropdownMenuContent>
              </DropdownMenu>
              <IconTip
                label="Clear the team"
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label="Clear the team"
                    disabled={!filled}
                    onClick={onClear}
                  >
                    <AppIcon icon={appIcons.actions.clearAll} />
                  </Button>
                }
              />
            </div>
          )}
        </div>
      )}

      {/*
       * Three across on a phone, so the team takes half the screen, not all
       * of it, 12px apart: a slot's corner × reaches 10px past its edge.
       */}
      <ol
        className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6"
        {...tourTarget("planner-team")}
      >
        {slots.map((member, index) => {
          const pokemon = member ? byId.get(member.formId) : undefined;
          const worst = member ? getWorstIssueFor(member.formId, issues) : null;
          const dropProps = drag.targetProps(index, {
            item: member ? index : null,
          });

          if (!member || !pokemon) {
            return (
              <li key={`open-${index}`} className="min-w-0" {...dropProps}>
                {replacing ? (
                  <button
                    type="button"
                    onClick={() => onPlace(index)}
                    className="focus-ring block w-full rounded-lg"
                  >
                    <PokemonEmptySlot
                      label={`Put ${replacing.name} in slot ${index + 1}`}
                      text="Put here"
                      className="text-13 hover:bg-white/50"
                    />
                  </button>
                ) : (
                  <PokemonEmptySlot
                    label={`Empty slot ${index + 1}`}
                    text="Empty"
                    className="text-13"
                    target={drag.isOver(index)}
                  />
                )}
              </li>
            );
          }

          return (
            <li
              key={`${member.formId}-${index}`}
              data-planner-slot={index}
              {...drag.sourceProps(index, {
                disabled: Boolean(replacing) || isPhone,
              })}
              {...dropProps}
              /*
               * Always on, so a slot turned before replace mode began still
               * settles when the pointer leaves; it turns only with the class.
               */
              {...cardTiltHandlers}
              className={cn(
                /*
                 * The slot turns toward the pointer as one, with its × and
                 * "!"; a drag carries the card alone (`data-drag-image`).
                 */
                "group/removable relative min-w-0 rounded-lg",
                slotDragSourceClassName,
                replacing
                  ? "motion-safe:animate-wiggle hover:animate-none"
                  : cardTiltClassName,
                drag.dragging === index && "opacity-60",
              )}
            >
              {/* A team member as the Play roster draws one: its card. */}
              <div data-drag-image className="h-full rounded-lg">
                <PokemonCollectorCard
                  size="lg"
                  imageUrl={pokemon.imageUrl}
                  /* The species' name; a form's own is read and shows on hover. */
                  name={pokemon.speciesName}
                  nameReadAs={pokemon.name}
                  tip={toFormNameTip(getPlannerFormTip(pokemon))}
                  count={replacing ? "Replace" : undefined}
                  /* Never a level: the picture takes the line's room too. */
                  keepTopLine={false}
                  types={pokemon.types}
                  /* Under a drag, or any card while one waits to replace it. */
                  target={drag.isOver(index) || Boolean(replacing)}
                  /* The slot turns instead. */
                  tilt={false}
                  detail={`slot ${index + 1}. ${replacing ? `Replace with ${replacing.name}` : "Edit"}`}
                  onClick={() =>
                    replacing ? onPlace(index) : onOpenSlot(index)
                  }
                />
              </div>
              {worst && !replacing ? (
                /* On the card's corner: the one thing worth a look. */
                <CornerBubble corner="inside-top-left">
                  <ExplanatoryTip
                    triggerVariant="raised"
                    triggerTone={
                      worst.severity === "block" || worst.severity === "hard"
                        ? "danger"
                        : "warn"
                    }
                    triggerLabel={`${pokemon.name}: ${worst.title}`}
                    content={
                      <TipCard
                        tone={
                          worst.severity === "block" ||
                          worst.severity === "hard"
                            ? "danger"
                            : "warn"
                        }
                        width="sm"
                      >
                        <TipHead name={pokemon.name} sub={worst.title} />
                        <TipBody>
                          <TextLink onClick={onOpenCheck} size="sm">
                            Open Team check
                          </TextLink>
                        </TipBody>
                      </TipCard>
                    }
                  />
                </CornerBubble>
              ) : null}
              {replacing ? null : (
                <CornerRemoveButton
                  label={`Remove ${pokemon.name}`}
                  onClick={() => onRemove(index)}
                />
              )}
            </li>
          );
        })}
      </ol>

      {/*
       * The one tip that matters most, then a link to Team check for the
       * rest; an empty team has nothing to check yet.
       */}
      {/*
       * On a phone Team check is one button that shows its result and
       * opens the check in a sheet.
       */}
      {filled ? (
        <button
          type="button"
          onClick={onOpenCheck}
          {...tourTarget("planner-check")}
          className="tile-link focus-ring text-ink-2 copy-note flex items-center gap-2 text-left md:hidden"
        >
          <TipMark tone={tip.tone} />
          <span className="min-w-0 flex-1">
            <b className="text-ink copy-strong block">Team check</b>
            {tip.text}
          </span>
          <AppIcon
            icon={appIcons.actions.next}
            size="md"
            className="shrink-0"
          />
        </button>
      ) : null}
      <p
        aria-live="polite"
        {...tourTarget("planner-check")}
        className={cn(
          "text-ink-2 copy-note flex items-center gap-2",
          filled && "max-md:sr-only",
        )}
      >
        <TipMark tone={tip.tone} />
        <span className="min-w-0 flex-1">
          {tip.text}
          {filled ? (
            <>
              {" "}
              <TextLink onClick={onOpenCheck} className="whitespace-nowrap">
                {tip.more ? "See more" : "Team check"}
              </TextLink>
            </>
          ) : null}
        </span>
      </p>
    </section>
  );
};

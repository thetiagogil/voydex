"use client";

import { useState } from "react";

import { TextLink } from "@/shared/components/actions/text-link";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { StepNumber } from "@/shared/components/labels/step-number";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import type { StoryPlaceVisit } from "../../data/story-map-model";
import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import {
  getStoryPlacePokemonByForm,
  type StoryPlacePokemonGroup,
} from "../../data/story-place-pokemon";
import type { StoryPlace } from "../../types";
import { StoryMilestoneBattles } from "./story-milestone-battles";
import {
  StoryPokemonByWay,
  StoryPokemonFaces,
} from "./story-place-pokemon-list";

/*
 * Where an open place leads (#690): the places entered through it, each
 * with how many Pokémon are found there or the milestone it is opened for
 * (the S.S. Anne).
 */
export type StoryPlaceAccess = {
  places: {
    id: number;
    /* It opens the milestone that happens there. */
    isMilestone?: boolean;
    name: string;
    pokemon: number;
  }[];
};

export const getStoryAccessRowId = (placeId: number) =>
  `story-access-${placeId}`;
export const storyAccessBackId = "story-access-back";

/* The link under an open step's name, so focus comes back to it. */
export const storyWhereId = "story-step-where";

/*
 * The way back from what was opened from another (a place from the town it
 * is entered through, or from the step that leads to it): an arrow where
 * its mark would stand, beside its name.
 */
export const StoryAccessBack = ({
  name,
  onSelect,
}: {
  /* The step or place it goes back to. */
  name: string;
  onSelect: () => void;
}) => (
  <Button
    id={storyAccessBackId}
    type="button"
    variant="secondary"
    size="icon"
    aria-label={`Back to ${name}`}
    onClick={onSelect}
  >
    <AppIcon icon={appIcons.actions.back} />
  </Button>
);

/*
 * A place on the Story's way opened in full (#199): what happens there, the
 * battles fought there and the Pokémon found there in the Play's game.
 * They come with the Story, so a place opens with them at once. Beside the
 * route (`compact`) they are one line of small pictures, each once and
 * every way together (#538), and See details opens them in full; in a
 * sheet they are in full at once: a part per way, two across, a gift's
 * giver and when said once for the ones that share them. A town lists the
 * places entered through it under Access to (its tower, its Safari Zone).
 * Opened from the map, a place the story comes to more than once lists
 * every visit in order, the ones behind you numbered in blue and the next
 * one marked (#702), where a step of the list is the one visit it is.
 */
export const StoryPlaceDetail = ({
  access,
  battles,
  compact,
  note,
  onAccessSelect,
  onBattleSelect,
  place,
  pokemon,
  visits,
}: {
  access?: StoryPlaceAccess | null;
  battles: StoryMatchupBattle[];
  compact: boolean;
  /* What happens there, in full. */
  note: string | null;
  onAccessSelect?: (placeId: number) => void;
  onBattleSelect: (battle: StoryMatchupBattle) => void;
  place: StoryPlace;
  /* The Pokémon found there, by way. */
  pokemon: StoryPlacePokemonGroup[];
  /* Every time the story comes there, in place of the one note. */
  visits?: StoryPlaceVisit[] | null;
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  /* Each Pokémon once, with every way you meet it there. */
  const glance = getStoryPlacePokemonByForm(pokemon);

  return (
    <>
      {visits?.length ? (
        <SheetSection
          heading={compact ? "label" : "title"}
          title="Visits"
          aside={visits.length}
        >
          <ol className="grid gap-4">
            {visits.map((visit, index) => (
              <li
                key={visit.key}
                aria-current={visit.state === "next" ? "step" : undefined}
                className="flex items-start gap-3"
              >
                <StepNumber
                  number={index + 1}
                  quiet={visit.state !== "passed"}
                />
                <div className="grid min-w-0 flex-1 justify-items-start gap-2">
                  {visit.state === "next" ? (
                    <StatusBadge tone="neutral">Next</StatusBadge>
                  ) : null}
                  <p
                    className={cn(
                      "copy-body",
                      visit.state === "next" ? "text-ink" : "text-ink-2",
                    )}
                  >
                    <span className="sr-only">
                      Visit {index + 1}
                      {visit.state === "passed" ? ", passed" : ""}:{" "}
                    </span>
                    {visit.note ?? "Passing through."}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </SheetSection>
      ) : note ? (
        <p className="text-ink copy-body">{note}</p>
      ) : null}
      {access?.places.length ? (
        <SheetSection heading={compact ? "label" : "title"} title="Access to">
          <ul className="grid gap-3">
            {access.places.map((item) => {
              const { name, routes } = splitPlaceName(item.name);

              return (
                <li key={item.id}>
                  <button
                    id={getStoryAccessRowId(item.id)}
                    type="button"
                    onClick={() => onAccessSelect?.(item.id)}
                    className="focus-ring tile-link flex w-full items-center gap-3 text-left"
                  >
                    <IconDisc>
                      <AppIcon icon={appIcons.product.location} />
                    </IconDisc>
                    <span className="grid min-w-0 flex-1">
                      <b className="text-ink copy-strong truncate">{name}</b>
                      <FactRow
                        className="text-ink-3 copy-meta"
                        facts={[
                          routes,
                          item.pokemon
                            ? `${item.pokemon} Pokémon`
                            : item.isMilestone
                              ? "Milestone"
                              : "No wild Pokémon",
                        ]}
                      />
                    </span>
                    <AppIcon
                      icon={appIcons.actions.next}
                      size="sm"
                      className="text-ink-3 shrink-0"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </SheetSection>
      ) : null}
      <StoryMilestoneBattles
        battles={battles}
        inCard={compact}
        onSelect={onBattleSelect}
      />
      <SheetSection
        heading={compact ? "label" : "title"}
        title="Pokémon found here"
        aside={compact && glance.length ? glance.length : undefined}
        action={
          compact && glance.length ? (
            <TextLink
              tone="quiet"
              size="sm"
              arrow="forward"
              standalone={false}
              className="inline-flex items-center gap-1"
              onClick={() => setDetailsOpen(true)}
            >
              See details
            </TextLink>
          ) : undefined
        }
      >
        {!glance.length ? (
          <p className="text-ink-3 copy-note">No wild Pokémon here.</p>
        ) : compact ? (
          <StoryPokemonFaces pokemon={glance} />
        ) : (
          <StoryPokemonByWay groups={pokemon} />
        )}
      </SheetSection>
      {compact && glance.length ? (
        <OverlaySheet
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          size="sm"
          title={`Pokémon at ${place.name}`}
          bodyClassName="grid content-start gap-6"
        >
          <StoryPokemonByWay groups={pokemon} />
        </OverlaySheet>
      ) : null}
    </>
  );
};

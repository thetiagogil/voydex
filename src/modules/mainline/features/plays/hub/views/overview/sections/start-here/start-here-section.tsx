"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import type { OverviewStartStep } from "@/modules/mainline/features/plays/hub/views/overview/data/start-here";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { Link } from "@/shared/components/actions/link";
import { SectionHead } from "@/shared/components/page/section-head";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

const startWays: Record<
  OverviewStartStep,
  {
    /* The page it goes to; none for Add a Pokémon, which opens over this one. */
    href: ((playId: string) => string) | null;
    icon: AppIconComponent;
    note: string;
    title: string;
  }
> = {
  "add-pokemon": {
    href: null,
    icon: appIcons.product.teamAdded,
    note: "Each catch joins your team",
    title: "Add a Pokémon",
  },
  pokedex: {
    href: appRoutes.mainlinePlayProgressPokedex,
    icon: appIcons.product.caught,
    note: "Tick what you catch",
    title: "Mark your Pokédex",
  },
  story: {
    href: appRoutes.mainlinePlayProgressStory,
    icon: appIcons.milestones.story,
    note: "Pick where you are in Story",
    title: "Already further in?",
  },
};

/*
 * Closing "Start here" is a choice for this device, not part of the Play:
 * it is kept in the browser, one key for each Play, and never backed up.
 */
const hiddenKey = (playId: string) => `voydex-start-here-hidden-${playId}`;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const readHidden = (playId: string) => {
  try {
    return window.localStorage.getItem(hiddenKey(playId)) !== null;
  } catch {
    return false;
  }
};

const hide = (playId: string) => {
  try {
    window.localStorage.setItem(hiddenKey(playId), "1");
  } catch {
    /* A full or blocked store only means it shows again next time. */
  }

  for (const listener of listeners) listener();
};

/*
 * One way in: a link with an arrow where it goes to a page, and a button
 * with a plus where it opens over this one.
 */
const StartRow = ({
  children,
  href,
  onClick,
}: {
  children: ReactNode;
  href: string | null;
  onClick: () => void;
}) => {
  const className =
    "tile-link focus-ring flex h-full w-full items-center gap-3 text-left";
  const content = (
    <>
      {children}
      <AppIcon
        icon={href ? appIcons.actions.next : appIcons.actions.create}
        size="md"
        className="text-ink-3 ml-auto shrink-0"
      />
    </>
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
};

/*
 * A Play that is getting going: the ways in it has not used yet, as rows you
 * open. Not a checklist: a row leaves once it is done, the section with its
 * last row, and its close button hides it on this device for good.
 */
export const StartHereSection = ({
  onAddPokemon,
  playId,
  steps,
}: {
  /* Opens Add Pokémon over the page. */
  onAddPokemon: () => void;
  playId: string;
  steps: OverviewStartStep[];
}) => {
  const titleId = useId();
  const hidden = useSyncExternalStore(
    subscribe,
    () => readHidden(playId),
    /* Nothing is known before the browser answers, so nothing is drawn. */
    () => true,
  );

  if (hidden || !steps.length) {
    return null;
  }

  return (
    <section aria-labelledby={titleId} className="grid gap-3">
      <SectionHead
        title="Start here"
        titleId={titleId}
        action={
          <Button
            type="button"
            variant="quiet"
            size="icon"
            aria-label="Hide Start here"
            onClick={() => hide(playId)}
          >
            <AppIcon icon={appIcons.actions.close} />
          </Button>
        }
      />
      <Card size="sm">
        <ul className="grid gap-2 sm:auto-cols-fr sm:grid-flow-col">
          {steps.map((step) => {
            const way = startWays[step];

            return (
              <li key={step} className="min-w-0">
                <StartRow
                  href={way.href?.(playId) ?? null}
                  onClick={onAddPokemon}
                >
                  <IconDisc>
                    <AppIcon icon={way.icon} size="md" />
                  </IconDisc>
                  <span className="grid min-w-0 gap-0.5">
                    <b className="copy-strong text-ink">{way.title}</b>
                    {/* Three across a tablet a note takes two lines: never cut. */}
                    <span className="text-ink-2 copy-meta">{way.note}</span>
                  </span>
                </StartRow>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
};

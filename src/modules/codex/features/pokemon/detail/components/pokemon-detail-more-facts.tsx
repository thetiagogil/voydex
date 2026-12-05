"use client";

import { useEffect, useState, type ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { FoldPanel } from "@/shared/components/fold";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

const PANEL_ID = "more-facts-panel";

/*
 * A phone's fold at the end of an entry: base stats, training, breeding and
 * the Pokédex numbers, the sections you rarely need mid game, behind one
 * line (as a team's Past members are). Each keeps its own title and card
 * inside. A link straight to one of them (`#base-stats`) opens the fold.
 */
export const PokemonDetailMoreFacts = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openForHash = () => {
      const target = window.location.hash
        ? document.getElementById(window.location.hash.slice(1))
        : null;

      if (target?.closest(`#${PANEL_ID}`)) {
        setOpen(true);
      }
    };

    openForHash();
    window.addEventListener("hashchange", openForHash);

    return () => window.removeEventListener("hashchange", openForHash);
  }, []);

  return (
    <section id="more-facts" aria-label="Stats and more" className="grid">
      <Button
        type="button"
        variant="quiet"
        className="justify-self-start"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((current) => !current)}
      >
        Stats, training and breeding
        <AppIcon
          icon={appIcons.actions.expand}
          inline="end"
          className={cn(
            "transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </Button>
      <FoldPanel id={PANEL_ID} open={open}>
        <div data-section-fold className="flex flex-col gap-6 pt-4">
          {children}
        </div>
      </FoldPanel>
    </section>
  );
};

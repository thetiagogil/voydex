"use client";

import type { ReactNode } from "react";

import { PageHeader } from "@/shared/components/page/page-header";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

import { useLook } from "./gallery-looks";

/* What a specimen sits on, so each look is judged on the surface it meets. */
type GalleryGround = "action" | "band" | "bar" | "card" | "ground";

/* The red top bar, with the inks its links read. */
const barClassName =
  "bg-band-deep text-white [--bar-brand:var(--surface)] [--bar-current-ink:var(--action-ink)] [--bar-hover:rgb(255_255_255/0.18)] [--bar-ink-2:#fff] [--bar-ink:#fff] [--focus:var(--surface)]";

const groundClassNames: Record<GalleryGround, string> = {
  action: "bg-action text-white",
  band: "bg-band",
  bar: barClassName,
  card: "bg-surface shadow-card",
  ground: "bg-bg border-line border",
};

/*
 * The same grounds on a family's wall: the card there is white already, and
 * the page's own colour would lose its top, so that one is the band's.
 */
const coverClassNames: Record<GalleryGround, string> = {
  action: "bg-action text-white",
  band: "bg-band",
  bar: barClassName,
  card: "",
  ground: "bg-band",
};

/* One family, or one piece, under its own heading. */
export const GallerySection = ({
  children,
  description,
  id,
  title,
}: {
  children: ReactNode;
  description?: ReactNode;
  id: string;
  title: ReactNode;
}) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="flex flex-col gap-4"
  >
    <PageHeader
      headingLevel="h2"
      title={title}
      headingId={`${id}-title`}
      description={description}
    />
    {children}
  </section>
);

/* A named group inside a family, such as a button's sizes. */
export const GalleryGroup = ({
  children,
  columns = 2,
  title,
}: {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  title: string;
}) => (
  <div className="flex flex-col gap-3">
    <h3 className="title-card">{title}</h3>
    <div
      className={cn(
        "grid gap-4",
        columns > 1 && "sm:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
      )}
    >
      {children}
    </div>
  </div>
);

/*
 * One look of one component, on the ground it meets, with its name under it.
 * Open on its piece's page the switch already names it, so it stands bigger
 * with its note alone, and on a card it is only the picture.
 */
export const Specimen = ({
  children,
  className,
  ground = "card",
  label,
  note,
}: {
  children: ReactNode;
  className?: string;
  ground?: GalleryGround;
  /* The component and the option that gives this look. */
  label: string;
  /* Where the app uses it. */
  note?: string;
}) => {
  const place = useLook(label);

  if (place === "hidden") return null;
  if (place === "window") return children;

  if (place === "cover") {
    return (
      <div
        className={cn(
          "flex grow flex-wrap content-center items-center justify-center gap-3 p-4 *:max-w-full",
          coverClassNames[ground],
          className,
        )}
      >
        {children}
      </div>
    );
  }

  const isOpen = place === "open";

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-lg p-4",
          isOpen ? "min-h-64 content-center justify-center" : "min-h-20",
          groundClassNames[ground],
          className,
        )}
      >
        {children}
      </div>
      {isOpen && !note ? null : (
        <figcaption className="text-ink-2 copy-meta">
          <FactRow
            facts={[
              isOpen ? null : (
                <span key="label" className="text-ink font-extrabold">
                  {label}
                </span>
              ),
              note,
            ]}
          />
        </figcaption>
      )}
    </figure>
  );
};

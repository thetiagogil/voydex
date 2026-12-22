"use client";

import { useState } from "react";

import { BackLink } from "@/shared/components/actions/back-link";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { DetailSectionRows } from "@/shared/components/surfaces/detail-section-rows";
import { Card } from "@/shared/components/ui/card";

import type { CatalogueEntry, CatalogueFamily } from "../../catalogue/types";
import {
  describeComponents,
  describeMainPiece,
} from "../../catalogue/utils/describe-components";
import { CatalogueText } from "./catalogue-text";
import { toFamilyHref } from "./gallery-address";
import { OneLook, useLookLabels } from "./gallery-looks";
import { GallerySection } from "./gallery-parts";
import { useSample } from "./gallery-sample";
import type { GallerySample } from "./gallery-types";
import { GalleryWindow } from "./gallery-window";

const screens = [
  { label: "Desktop", value: "desktop" },
  { label: "Phone", value: "phone" },
] as const;

/* The piece itself, one look at a time, on a desktop or in a phone's window. */
const PieceStage = ({
  entry,
  sample,
}: {
  entry: CatalogueEntry;
  sample: GallerySample;
}) => {
  const looks = useLookLabels();
  const [picked, setPicked] = useState<string>();
  const [screen, setScreen] = useState<"desktop" | "phone">(
    sample.framed === "phone" ? "phone" : "desktop",
  );
  const look = picked ?? looks.labels[0];
  const inWindow = Boolean(sample.framed) || screen === "phone";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {looks.labels.length > 1 ? (
          <SegmentedControl
            ariaLabel="Look"
            value={look ?? null}
            onValueChange={setPicked}
            options={looks.labels.map((label) => ({ label, value: label }))}
          />
        ) : null}
        {/* On a phone the page is that window already. */}
        {sample.framed === "phone" ? null : (
          <div className="ml-auto max-md:hidden">
            <SegmentedControl
              ariaLabel="Screen"
              variant="segment"
              size="sm"
              value={screen}
              onValueChange={setScreen}
              options={screens}
            />
          </div>
        )}
      </div>
      {/* Stays mounted beside the window, since its looks name the switch. */}
      <div hidden={inWindow}>
        <OneLook {...looks} look={look} namesOnly={Boolean(sample.framed)}>
          <sample.Sample />
        </OneLook>
      </div>
      {inWindow ? (
        <div className="flex justify-center">
          <GalleryWindow
            key={`${look} ${screen}`}
            id={entry.id}
            look={look}
            name={entry.names[0] ?? entry.job}
            screen={screen}
            windowHeight={sample.phoneHeight}
          />
        </div>
      ) : null}
    </div>
  );
};

/*
 * One piece open: its looks first, big, and its words folded under them. A
 * piece nobody has drawn yet has only its words, so they start open.
 */
export const GalleryPiece = ({
  entry,
  family,
}: {
  entry: CatalogueEntry;
  family: CatalogueFamily;
}) => {
  const sample = useSample(entry.id);
  const facts = [
    ...(entry.use || entry.names.length > 1
      ? [{ id: "parts", lines: [describeComponents(entry)], title: "Parts" }]
      : []),
    { id: "options", lines: entry.options, title: "Options" },
    { id: "on-a-phone", lines: [entry.phone], title: "On a phone" },
    { id: "never", lines: entry.never, title: "Never" },
  ];

  return (
    <div className="flex flex-col gap-2">
      <BackLink
        href={toFamilyHref(family.id, entry.level)}
        label={family.title}
      />
      <GallerySection
        id={entry.id}
        title={<CatalogueText text={entry.job} />}
        description={<CatalogueText text={describeMainPiece(entry)} />}
      >
        {sample ? (
          <PieceStage entry={entry} sample={sample} />
        ) : (
          <Card size="sm" className="copy-body text-ink-2 items-center">
            No picture yet
          </Card>
        )}
        <DetailSectionRows
          defaultOpen={sample ? [] : facts.map(({ id }) => id)}
        >
          {facts.map(({ id, lines, title }) => (
            <DetailSectionCard
              key={id}
              id={id}
              layout="row"
              headingLevel={3}
              title={title}
            >
              <ul className="copy-body text-ink-2 grid gap-1.5">
                {lines.map((line) => (
                  <li
                    key={line}
                    className="wrap-anywhere first-letter:uppercase"
                  >
                    <CatalogueText text={line} />
                  </li>
                ))}
              </ul>
            </DetailSectionCard>
          ))}
        </DetailSectionRows>
      </GallerySection>
    </div>
  );
};

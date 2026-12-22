"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";

import { catalogue } from "../../catalogue/data/catalogue";
import { CatalogueText } from "./catalogue-text";
import { GalleryEntry } from "./gallery-entry";
import { GalleryFoundations } from "./gallery-foundations";
import { GalleryNav } from "./gallery-nav";
import { GallerySection } from "./gallery-parts";
import { GalleryPiece, readPiece } from "./gallery-phone";
import { findSample } from "./samples/gallery-samples";

/* The families, then what every one of them is drawn with. */
const places = [
  ...catalogue,
  { id: "colours", title: "Colours" },
  { id: "type", title: "Type" },
  { id: "edges", title: "Edges and shadows" },
];

const GalleryPage = () => (
  <main className="flex flex-col gap-8 pb-16 [--bar-h:0rem] [--page-width:100rem]">
    <PageBand>
      <PageHeader
        title="Component gallery"
        description="Every shared component by the job it does, on a desktop and on a phone. Only shown while developing."
      />
    </PageBand>
    <div className="page-column grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <GalleryNav places={places} />
      <div className="flex min-w-0 flex-col gap-14">
        {catalogue.map((family) => (
          <GallerySection
            key={family.id}
            id={family.id}
            title={family.title}
            description={family.intro && <CatalogueText text={family.intro} />}
          >
            {family.entries.map((entry) => (
              <GalleryEntry key={entry.id} entry={entry} />
            ))}
          </GallerySection>
        ))}
        <GalleryFoundations />
      </div>
    </div>
  </main>
);

const GalleryView = () => {
  const piece = readPiece(useSearchParams());
  const sample = piece ? findSample(piece) : undefined;

  return piece && sample ? (
    <GalleryPiece id={piece} sample={sample} />
  ) : (
    <GalleryPage />
  );
};

/*
 * The catalogue of shared components, drawn: the 11 families agents read in
 * the voydex-components skill, each piece with its live looks. A change to a
 * piece is reviewed here before it reaches a screen. Shown only while
 * developing.
 */
export const ComponentGallery = () => (
  <Suspense>
    <GalleryView />
  </Suspense>
);

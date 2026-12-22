"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";

import { catalogue } from "../../catalogue/data/catalogue";
import { readAddress } from "./gallery-address";
import { GalleryFamily } from "./gallery-family";
import { foundations } from "./gallery-foundations";
import { GalleryNav } from "./gallery-nav";
import { GalleryFrame } from "./gallery-window";
import { GalleryPiece } from "./gallery-piece";
import { SamplesContext, useSample } from "./gallery-sample";
import type { GallerySamples } from "./gallery-types";
import { gallerySamples } from "./samples/gallery-samples";

/* The families, then what every one of them is drawn with. */
const places = [...catalogue, ...foundations];

const findPiece = (id: string | null) => {
  const family = catalogue.find(({ entries }) =>
    entries.some((entry) => entry.id === id),
  );
  const entry = family?.entries.find((row) => row.id === id);

  return family && entry ? { entry, family } : null;
};

const GalleryView = () => {
  const address = readAddress(useSearchParams());
  const framed = useSample(address.frame);

  if (address.frame && framed) {
    return (
      <GalleryFrame id={address.frame} look={address.look} sample={framed} />
    );
  }

  const piece = findPiece(address.piece);
  const foundation = foundations.find(({ id }) => id === address.family);
  const family =
    piece?.family ??
    catalogue.find(({ id }) => id === address.family) ??
    catalogue[0];

  return (
    <main className="flex flex-col gap-6 pb-16 [--bar-h:0rem] [--page-width:100rem]">
      <PageBand>
        <PageHeader title="Component gallery" />
      </PageBand>
      <div className="page-column grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <GalleryNav
          places={places}
          current={piece ? family.id : (foundation ?? family).id}
        />
        <div className="min-w-0">
          {piece ? (
            <GalleryPiece key={piece.entry.id} {...piece} />
          ) : foundation ? (
            <foundation.Content />
          ) : (
            <GalleryFamily family={family} levelId={address.level} />
          )}
        </div>
      </div>
    </main>
  );
};

/*
 * The catalogue of shared components, drawn: the 11 families agents read in
 * the voydex-components skill, one at a time as pictures, and each piece on
 * its own with a switch for its looks. A change to a piece is reviewed here
 * before it reaches a screen. Shown only while developing.
 */
export const ComponentGallery = ({
  samples,
}: {
  /* The product's own pieces, which only the route can reach. */
  samples: GallerySamples;
}) => (
  <SamplesContext value={{ ...gallerySamples, ...samples }}>
    <Suspense>
      <GalleryView />
    </Suspense>
  </SamplesContext>
);

"use client";

import { useEffect, useRef } from "react";

import { Link } from "@/shared/components/actions/link";
import { Card } from "@/shared/components/ui/card";

import type { CatalogueEntry } from "../../catalogue/types";
import { describeMainPiece } from "../../catalogue/utils/describe-components";
import { CatalogueText } from "./catalogue-text";
import { toPieceHref } from "./gallery-address";
import { OneLook, useLookLabels } from "./gallery-looks";
import { useSample } from "./gallery-sample";
import type { GallerySample } from "./gallery-types";

/* How small a picture is, and how much smaller it may get to fit its card. */
const pictureZooms = [0.72, 0.64, 0.56, 0.48, 0.4];

/*
 * A piece's first look, small. A picture only: nothing in it can be used. A
 * look taller than the card shrinks until all of it shows.
 */
const CardPicture = ({
  sample: { Cover, Sample },
}: {
  sample: GallerySample;
}) => {
  const looks = useLookLabels();
  const windowRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const Picture = Cover ?? Sample;

  useEffect(() => {
    const frame = windowRef.current;
    const picture = pictureRef.current;

    if (!frame || !picture) return;

    const observer = new ResizeObserver(() => {
      for (const zoom of pictureZooms) {
        picture.style.zoom = String(zoom);
        if (frame.scrollHeight <= frame.clientHeight + 1) return;
      }
    });

    observer.observe(frame);
    observer.observe(picture);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={windowRef}
      inert
      aria-hidden
      className="flex h-36 flex-col overflow-hidden"
    >
      {/* With less motion every change is a very short one, and this is read at once. */}
      <div
        ref={pictureRef}
        className="flex shrink-0 grow flex-col transition-none"
      >
        <OneLook {...looks} place="cover">
          <Picture />
        </OneLook>
      </div>
    </div>
  );
};

/*
 * A piece on its family's wall: what it looks like and its job. The link lies
 * over the card, beside the picture and never round it, since a picture can
 * hold links of its own. The card isn't named a card to the pieces drawn in
 * it, so they keep the look they have on a page.
 */
export const GalleryCard = ({ entry }: { entry: CatalogueEntry }) => {
  const sample = useSample(entry.id);

  return (
    <Card
      data-slot="gallery-card"
      variant="interactive"
      size="sm"
      className="relative h-full gap-0 p-0"
    >
      {sample ? (
        <CardPicture sample={sample} />
      ) : (
        <p className="text-ink-2 copy-meta grid h-36 place-items-center">
          No picture yet
        </p>
      )}
      <div className="border-line flex flex-col gap-1 border-t p-4">
        <h3 id={`${entry.id}-job`} className="title-card">
          <CatalogueText text={entry.job} />
        </h3>
        <p
          id={`${entry.id}-name`}
          className="copy-meta text-ink-2 wrap-anywhere"
        >
          <CatalogueText text={describeMainPiece(entry)} />
        </p>
      </div>
      <Link
        href={toPieceHref(entry.id)}
        aria-labelledby={`${entry.id}-job ${entry.id}-name`}
        data-slot="card-open"
        className="absolute inset-0 rounded-[inherit] outline-none"
      />
    </Card>
  );
};

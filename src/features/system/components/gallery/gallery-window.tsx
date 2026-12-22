"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/shared/utils/cn";

import { toFrameHref } from "./gallery-address";
import { OneLook, useLookLabels } from "./gallery-looks";
import type { GallerySample } from "./gallery-types";

type PieceHeight = { galleryPiece: string; height: number };

const isPieceHeight = (data: unknown): data is PieceHeight =>
  typeof data === "object" &&
  data !== null &&
  "galleryPiece" in data &&
  "height" in data;

/* One look alone in its own window, which tells the gallery how tall it is. */
export const GalleryFrame = ({
  id,
  look,
  sample: { framed, Sample },
}: {
  id: string;
  look?: string;
  sample: GallerySample;
}) => {
  const looks = useLookLabels();
  const pieceRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const piece = pieceRef.current;

    if (!piece || window.parent === window) return;

    const observer = new ResizeObserver(() => {
      const message: PieceHeight = {
        galleryPiece: id,
        height: Math.ceil(piece.getBoundingClientRect().height),
      };

      window.parent.postMessage(message, window.location.origin);
    });

    observer.observe(piece);

    return () => observer.disconnect();
  }, [id]);

  return (
    <main
      ref={pieceRef}
      className={framed ? "flex min-h-dvh flex-col" : "grid gap-4 p-4"}
    >
      {/*
       * Next's own development badge would cover a small frame, and a phone's
       * scrollbar takes no room.
       */}
      <style>
        {
          "nextjs-portal { display: none } html { scrollbar-gutter: auto } html { scrollbar-width: none }"
        }
      </style>
      <OneLook {...looks} look={look} place={framed ? "window" : "open"}>
        <Sample />
      </OneLook>
    </main>
  );
};

/*
 * A piece in a real window, 390px wide for a phone, so every rule for that
 * screen applies as it does there.
 */
export const GalleryWindow = ({
  id,
  look,
  name,
  screen,
  windowHeight,
}: {
  id: string;
  look?: string;
  name: string;
  screen: "desktop" | "phone";
  /* As tall as its look without it. */
  windowHeight?: number;
}) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(160);

  useEffect(() => {
    const follow = ({ data, origin, source }: MessageEvent<unknown>) => {
      if (
        origin === window.location.origin &&
        source === frameRef.current?.contentWindow &&
        isPieceHeight(data)
      ) {
        setHeight(data.height);
      }
    };

    window.addEventListener("message", follow);

    return () => window.removeEventListener("message", follow);
  }, []);

  return (
    <iframe
      ref={frameRef}
      aria-label={`${name} on a ${screen}`}
      src={toFrameHref(id, look)}
      style={{ height: windowHeight ?? height }}
      className={cn(
        "border-line bg-bg max-w-full rounded-lg border",
        screen === "phone" ? "box-content w-97.5" : "w-full",
      )}
    />
  );
};

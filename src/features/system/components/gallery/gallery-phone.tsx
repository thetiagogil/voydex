"use client";

import { useEffect, useRef, useState } from "react";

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
  sample: { Sample },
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
    <main ref={pieceRef} className="grid gap-4 p-4">
      {/* Next's own development badge would cover a small frame. */}
      <style>{"nextjs-portal { display: none }"}</style>
      <OneLook {...looks} look={look}>
        <Sample />
      </OneLook>
    </main>
  );
};

/*
 * A piece in a real 390px window, so every phone rule applies as it does on
 * a phone.
 */
export const GalleryPhone = ({
  id,
  look,
  name,
  phoneHeight,
}: {
  id: string;
  look?: string;
  name: string;
  phoneHeight?: number;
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
      aria-label={`${name} on a phone`}
      src={toFrameHref(id, look)}
      style={{ height: phoneHeight ?? height }}
      className="border-line bg-bg box-content w-97.5 max-w-full rounded-lg border"
    />
  );
};

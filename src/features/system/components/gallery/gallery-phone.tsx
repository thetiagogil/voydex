"use client";

import { useEffect, useRef, useState } from "react";

import type { GallerySample } from "./gallery-types";

/* The address of one piece alone, which a phone frame opens. */
const pieceParam = "piece";
const toPieceHref = (id: string) => `/gallery?${pieceParam}=${id}`;

export const readPiece = (params: URLSearchParams) => params.get(pieceParam);

type PieceHeight = { galleryPiece: string; height: number };

const isPieceHeight = (data: unknown): data is PieceHeight =>
  typeof data === "object" &&
  data !== null &&
  "galleryPiece" in data &&
  "height" in data;

/* One piece alone in its own window, which tells the gallery how tall it is. */
export const GalleryPiece = ({
  id,
  sample: { Sample },
}: {
  id: string;
  sample: GallerySample;
}) => {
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
      <Sample />
    </main>
  );
};

/*
 * A piece in a real 390px window, so every phone rule applies as it does on
 * a phone. The window opens only when the piece comes near the screen.
 */
export const GalleryPhone = ({
  id,
  name,
  phoneHeight,
}: {
  id: string;
  name: string;
  phoneHeight?: number;
}) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [height, setHeight] = useState(160);

  useEffect(() => {
    const frame = frameRef.current;

    if (!frame) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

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
      src={isNear ? toPieceHref(id) : undefined}
      style={{ height: phoneHeight ?? height }}
      className="border-line bg-bg box-content w-97.5 rounded-lg border"
    />
  );
};

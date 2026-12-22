"use client";

import { createContext, useContext } from "react";

import type { GallerySample, GallerySamples } from "./gallery-types";

/* Every sample the gallery was given: its own and the product's. */
export const SamplesContext = createContext<GallerySamples>({});

/* A piece's live looks, or none while nobody has drawn them. */
export const useSample = (
  id: string | null | undefined,
): GallerySample | undefined => {
  const samples = useContext(SamplesContext);

  return id ? samples[id] : undefined;
};

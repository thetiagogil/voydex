import type { GallerySample, GallerySamples } from "../gallery-types";
import { actionSamples } from "./action-samples";
import { choiceSamples } from "./choice-samples";
import { fieldSamples } from "./field-samples";
import { labelSamples } from "./label-samples";
import { overlaySamples } from "./overlay-samples";
import { pageSamples } from "./page-samples";
import { rowSamples } from "./row-samples";
import { surfaceSamples } from "./surface-samples";
import { tipSamples } from "./tip-samples";

const gallerySamples: GallerySamples = {
  ...actionSamples,
  ...choiceSamples,
  ...fieldSamples,
  ...labelSamples,
  ...overlaySamples,
  ...pageSamples,
  ...rowSamples,
  ...surfaceSamples,
  ...tipSamples,
};

export const sampledIds = Object.keys(gallerySamples);

/* A piece's live looks, or none while nobody has drawn them. */
export const findSample = (id: string): GallerySample | undefined =>
  gallerySamples[id];

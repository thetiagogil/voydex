import type { GallerySamples } from "../gallery-types";
import { actionSamples } from "./action-samples";
import { choiceSamples } from "./choice-samples";
import { fieldSamples } from "./field-samples";
import { labelSamples } from "./label-samples";
import { overlaySamples } from "./overlay-samples";
import { pageSamples } from "./page-samples";
import { rowSamples } from "./row-samples";
import { surfaceSamples } from "./surface-samples";
import { tipSamples } from "./tip-samples";

/* The looks of the shared pieces, by family. */
export const gallerySamples: GallerySamples = {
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

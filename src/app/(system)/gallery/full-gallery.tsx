"use client";

import { ComponentGallery } from "@/features/system/components/gallery/component-gallery";

import { productSamples } from "./samples/product-samples";

/* The gallery with the product's pieces drawn in it too. */
export const FullGallery = () => <ComponentGallery samples={productSamples} />;

import type { ComponentType } from "react";

export type GallerySample = {
  /* The live looks of one piece, each in a `Specimen`. */
  Sample: ComponentType;
  /*
   * Its picture on the family's wall, for a piece whose looks are only the
   * button that opens it. In a `Specimen` too.
   */
  Cover?: ComponentType;
  /*
   * The phone frame's height, for a piece that opens something over the page
   * (a menu, a sheet, a tip). The others are as tall as their looks.
   */
  phoneHeight?: number;
  /*
   * Drawn in a window of its own, edge to edge, for a piece that sticks to
   * the window (a bar, a band) or that a page has only once: on every screen,
   * or on `phone` alone for one that only phones have. It needs a `Cover`,
   * and a `phoneHeight` for that window.
   */
  framed?: "every-screen" | "phone";
};

/* Samples by the id of the catalogue row they show. */
export type GallerySamples = Readonly<Record<string, GallerySample>>;

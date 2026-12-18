"use client";

import type { ComponentProps } from "react";

import { useScrollReveal } from "@/shared/hooks/use-scroll-reveal";

/*
 * A long list of cards (the Codex's Pokémon and games, the Collection)
 * whose cards fade in as they scroll into view, once each
 * (`useScrollReveal`). A `ul` with `as="ul"`.
 */
export const ScrollReveal = ({
  as = "div",
  ...props
}:
  | (ComponentProps<"div"> & { as?: "div" })
  | (ComponentProps<"ul"> & { as: "ul" })) => {
  const ref = useScrollReveal();

  return as === "ul" ? (
    <ul ref={ref} {...(props as ComponentProps<"ul">)} />
  ) : (
    <div ref={ref} {...(props as ComponentProps<"div">)} />
  );
};

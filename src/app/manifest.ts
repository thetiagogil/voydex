import type { MetadataRoute } from "next";

import { appRoutes } from "@/config/routes";

/* Written once by the build, a plain file like every page. */
export const dynamic = "force-static";

/*
 * What makes Voydex installable: from the Home Screen it opens as its own
 * app, and the browser keeps its data (Safari clears a site's data after
 * seven days unused unless it is installed).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#eef3fb",
    description: "A Pokémon companion for tracking and planning playthroughs.",
    display: "standalone",
    /* Drawn by `npm run icons:generate` from the one V shape. */
    icons: [
      { sizes: "192x192", src: "/brand/icon-192.png", type: "image/png" },
      { sizes: "512x512", src: "/brand/icon-512.png", type: "image/png" },
      {
        purpose: "maskable",
        sizes: "512x512",
        src: "/brand/icon-maskable-512.png",
        type: "image/png",
      },
      {
        sizes: "any",
        src: "/brand/voydex-app-icon.svg",
        type: "image/svg+xml",
      },
    ],
    name: "Voydex",
    scope: "/",
    short_name: "Voydex",
    start_url: appRoutes.mainline,
    theme_color: "#cf342b",
  };
}

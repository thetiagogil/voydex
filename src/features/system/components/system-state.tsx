import type { ReactNode } from "react";

import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { PageBand } from "@/shared/components/page/page-band";
import { cn } from "@/shared/utils/cn";

type SystemStateProps = {
  /* Up to two actions: the main button, then a secondary one. */
  actions: ReactNode;
  /* One Pokémon standing on its patch of grass, when the route has one. */
  art?: { name: string; url: string | null } | null;
  /* Opens on the page band: for a state shown under a bar. */
  band?: boolean;
  description: ReactNode;
  eyebrow?: ReactNode;
  title: string;
};

/*
 * A page that has nothing to show (v3 `.nf`): centred, a Baloo 2 title, one
 * sentence, at most two actions. The grass is EmptyState's small patch.
 * Under the app's or the site's bar it opens on the band, as every page
 * does (`band`). Standing alone with no bar (a device that can't open), it
 * sits on the wall as the loading screen does.
 */
export const SystemState = ({
  actions,
  art,
  band = false,
  description,
  eyebrow,
  title,
}: SystemStateProps) => {
  const state = (
    <section
      className={cn(
        "mx-auto flex w-full max-w-140 flex-col items-center text-center",
        band ? "mt-4 mb-4 sm:mt-6 sm:mb-6" : "mt-10 mb-5 sm:mt-16",
      )}
    >
      {art ? (
        <span
          aria-hidden
          className="relative mb-4 grid h-40 w-48 place-items-end justify-center sm:h-47.5 sm:w-55"
        >
          <span className="bg-hill absolute bottom-1 h-8.5 w-44 rounded-[50%] sm:w-50" />
          {/*
           * Lazy so React doesn't preload the art on every page: the
           * not-found boundary is rendered ahead of time with each layout.
           */}
          <FallbackImage
            data-no-pokemon-tip="art"
            src={art.url}
            name={art.name}
            fallback="badge"
            loading="lazy"
            className="relative size-36 object-contain sm:size-42.5"
          />
        </span>
      ) : null}
      {eyebrow ? <p className="copy-label text-ink-2">{eyebrow}</p> : null}
      <h1 className="title-page mt-1.5 mb-2.5">{title}</h1>
      <p className="text-17 text-ink-2 mb-6.5 max-w-md leading-relaxed">
        {description}
      </p>
      <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
        {actions}
      </div>
    </section>
  );

  return band ? <PageBand>{state}</PageBand> : state;
};

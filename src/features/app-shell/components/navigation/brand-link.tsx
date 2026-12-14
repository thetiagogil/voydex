"use client";

import { appRoutes } from "@/config/routes";
import { Logo } from "@/shared/components/brand/logo";
import { Link } from "@/shared/components/link";

/*
 * The V tile and the name in the bar: on every page they lead to the front
 * page, from inside the app too, and keep you logged in. Nothing on the
 * device changes. In the app's bar (`withSections`) the name gives its room
 * to the sections on a tablet.
 */
export const BrandLink = ({
  withSections = false,
}: {
  withSections?: boolean;
}) => (
  <Link
    href={appRoutes.home}
    aria-label="Voydex home"
    className="inline-flex h-11 min-w-11 shrink-0 items-center rounded-sm"
  >
    {/*
     * The name stays on phones: there the strip holds nothing else. On a
     * tablet the app's bar gives its room to the sections.
     */}
    <Logo
      showText
      markClassName="size-9 bg-(--bar-brand) text-action"
      textClassName={
        withSections ? "text-white md:max-lg:sr-only" : "text-white"
      }
    />
  </Link>
);

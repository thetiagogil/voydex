"use client";

import { appRoutes } from "@/config/routes";
import { leaveApp } from "@/config/front-door";
import { Logo } from "@/shared/components/brand/logo";
import { Link } from "@/shared/components/link";

/*
 * The V tile and the name in the bar: on every page they lead to the front
 * page. From inside the app they leave it (`leavesApp`), as Leave the app
 * does, but go straight to the front page (with Continue) rather than Log
 * in, and keep you logged in. Nothing on the device changes.
 */
export const BrandLink = ({ leavesApp = false }: { leavesApp?: boolean }) => (
  <Link
    href={appRoutes.home}
    aria-label="Voydex home"
    onClick={leavesApp ? leaveApp : undefined}
    className="inline-flex h-11 min-w-11 shrink-0 items-center rounded-sm"
  >
    {/*
     * The name stays on phones: there the strip holds nothing else. On a
     * tablet the app's bar gives its room to the sections.
     */}
    <Logo
      showText
      markClassName="size-9 bg-(--bar-brand) text-action"
      textClassName={leavesApp ? "text-white md:max-lg:sr-only" : "text-white"}
    />
  </Link>
);

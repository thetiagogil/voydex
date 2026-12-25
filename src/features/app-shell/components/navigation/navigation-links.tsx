"use client";

import { usePathname } from "next/navigation";

import {
  isCurrentLink,
  type AppNavigationLink,
} from "@/features/app-shell/utils/app-navigation";
import { BarLink } from "@/shared/components/page/bar-link";
import { cn } from "@/shared/utils/cn";

type NavigationLinksProps = {
  ariaLabel: string;
  className?: string;
  links: readonly AppNavigationLink[];
};

/*
 * The bar's sections (v3 `.links`), inside the top bar's pill. The current one is a plain white pill in the selected ink.
 * It swaps at once, never fades, so a change of section doesn't flicker
 * between the two links.
 */
export const NavigationLinks = ({
  ariaLabel,
  className,
  links,
}: NavigationLinksProps) => {
  const pathname = usePathname();

  return (
    <nav aria-label={ariaLabel} className={cn("items-center gap-2", className)}>
      {links.map((link) => {
        const isCurrent = isCurrentLink(pathname, link);

        return (
          <BarLink key={link.href} href={link.href} current={isCurrent}>
            {link.label}
          </BarLink>
        );
      })}
    </nav>
  );
};

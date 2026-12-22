import type { ComponentProps } from "react";

import { Logo } from "@/shared/components/labels/logo";
import { Link } from "@/shared/components/actions/link";

/*
 * The logo as a link, such as the V tile and the name in the bar: a 44px
 * tap round the logo, its focus ring a soft square.
 */
export const LogoLink = ({
  "aria-label": ariaLabel,
  href,
  ...logoProps
}: ComponentProps<typeof Logo> & {
  "aria-label": string;
  href: string;
}) => (
  <Link
    href={href}
    aria-label={ariaLabel}
    className="inline-flex h-11 min-w-11 shrink-0 items-center rounded-sm"
  >
    <Logo {...logoProps} />
  </Link>
);

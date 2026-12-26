import type { ComponentProps } from "react";

import { Link } from "@/shared/components/actions/link";
import { buttonVariants } from "@/shared/components/ui/button";

/*
 * A link drawn as a button: it goes somewhere, with a button's weight (Browse
 * the Codex, Open in Codex, Archived). It takes a `Button`'s variants and
 * sizes and stays a link to a screen reader and a middle click. `className`
 * only places it. A place on the same page (`#your-plays`) is a plain anchor,
 * so the page glides there (`glideOnLinkClick`) without fading.
 */
export const ButtonLink = ({
  className,
  href,
  prefetch,
  size = "default",
  variant = "default",
  wrap,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> &
  Pick<
    NonNullable<Parameters<typeof buttonVariants>[0]>,
    "size" | "variant" | "wrap"
  > & { href: string }) => {
  const look = {
    className: buttonVariants({ className, size, variant, wrap }),
    "data-control": "button",
    "data-size": size,
    "data-variant": variant,
  };

  return href.startsWith("#") ? (
    <a href={href} {...props} {...look} />
  ) : (
    <Link href={href} prefetch={prefetch} {...props} {...look} />
  );
};

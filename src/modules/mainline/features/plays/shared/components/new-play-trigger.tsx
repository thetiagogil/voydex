"use client";

import type { ComponentProps, ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { useNewPlayDialog } from "@/modules/mainline/features/plays/shared/client/new-play-dialog-context";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";

type NewPlayTriggerProps = Pick<
  ComponentProps<typeof Button>,
  "size" | "variant"
> & {
  "aria-label"?: string;
  children: ReactNode;
  /* Only places it: its look is a `Button`'s, by `variant` and `size`. */
  className?: string;
  /* Opens New Play with this game already picked. */
  gameSlug?: string;
  /* A hover and focus label (a tip, never the browser's `title`). */
  tip?: string;
};

/*
 * Every New Play button inside Mainline: it opens New Play as a dialog over
 * the page, without changing the address. Outside Mainline it is a plain
 * link to Mainline that opens it there.
 */
export const NewPlayTrigger = ({
  children,
  className,
  gameSlug,
  size,
  tip,
  variant,
  "aria-label": ariaLabel,
}: NewPlayTriggerProps) => {
  const opener = useNewPlayDialog();

  if (!opener) {
    return (
      <IconTip
        label={tip}
        trigger={
          <ButtonLink
            href={appRoutes.mainlineNewPlay(gameSlug)}
            aria-label={ariaLabel}
            className={className}
            size={size}
            variant={variant}
          >
            {children}
          </ButtonLink>
        }
      />
    );
  }

  return (
    <IconTip
      label={tip}
      trigger={
        <Button
          type="button"
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          className={className}
          size={size}
          variant={variant}
          onClick={() => opener.open({ gameSlug })}
        >
          {children}
        </Button>
      }
    />
  );
};

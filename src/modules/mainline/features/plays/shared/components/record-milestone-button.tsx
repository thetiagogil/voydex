import { Link } from "@/shared/components/link";
import type { ComponentProps } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

type RecordMilestoneButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "size" | "variant"
> & {
  /* Opens a page instead, such as Story's record form for a choice. */
  href?: string;
  /* "Record Cascade Badge", or a shorter word where the milestone is named beside it. */
  label: string;
  /* While it saves: a spinner in place of the check. */
  pending?: boolean;
  /*
   * Below 768px, the short word shown in place of the label ("Record"),
   * where the milestone's name is the title right above the button. The
   * label stays the button's name for a screen reader, and shows from 768px.
   */
  phoneLabel?: string;
};

/*
 * The one button that records a Story milestone, wherever it sits (Overview's
 * next objective, the partner hero, Story's panel): the page's main action,
 * led by a check, its long names wrapping on phones instead of overflowing,
 * or one short word there where the name is already beside it (`phoneLabel`).
 */
export const RecordMilestoneButton = ({
  className,
  href,
  label,
  pending = false,
  phoneLabel,
  ...props
}: RecordMilestoneButtonProps) => {
  const classNames = cn(
    "h-auto min-h-9 py-1.5 text-left whitespace-normal sm:whitespace-nowrap",
    className,
  );
  const content = (
    <>
      {pending ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <AppIcon icon={appIcons.status.active} />
      )}
      {phoneLabel ? (
        <>
          <span aria-hidden className="md:hidden">
            {phoneLabel}
          </span>
          <span className="max-md:sr-only">{label}</span>
        </>
      ) : (
        label
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cn(buttonVariants(), classNames)}>
        {content}
      </Link>
    );
  }

  return (
    <Button
      type="button"
      aria-busy={pending || undefined}
      className={classNames}
      {...props}
    >
      {content}
    </Button>
  );
};

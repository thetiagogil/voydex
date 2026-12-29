import type { ComponentProps } from "react";

import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";

type RecordMilestoneButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "className" | "size" | "variant"
> & {
  className?: string;
  /* Opens a page instead, such as Story's record form for a choice. */
  href?: string;
  /* "Record Cascade Badge", or a shorter word where the milestone is named beside it. */
  label: string;
  /* While it saves: a spinner in place of the check. */
  pending?: boolean;
  /*
   * Not your next step: a quiet button, where recording it records the ones
   * before it too and asks first.
   */
  quiet?: boolean;
  /*
   * Below 768px, the short word shown in place of the label ("Record"),
   * where the milestone's name is the title right above the button. The
   * label stays the button's name for a screen reader, and shows from 768px.
   */
  phoneLabel?: string;
};

/*
 * The one button that records a Story milestone, wherever it sits (Overview's
 * next objective, Story's panel): the page's main action,
 * or a quiet one for a milestone further on (`quiet`),
 * led by a check, its long names wrapping on phones instead of overflowing,
 * or one short word there where the name is already beside it (`phoneLabel`).
 */
export const RecordMilestoneButton = ({
  className,
  href,
  label,
  pending = false,
  phoneLabel,
  quiet = false,
  ...props
}: RecordMilestoneButtonProps) => {
  const content = (
    <>
      <AppIcon icon={appIcons.status.active} />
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
      <ButtonLink href={href} wrap className={className}>
        {content}
      </ButtonLink>
    );
  }

  return (
    <Button
      type="button"
      pending={pending}
      variant={quiet ? "secondary" : "default"}
      wrap
      className={className}
      {...props}
    >
      {content}
    </Button>
  );
};

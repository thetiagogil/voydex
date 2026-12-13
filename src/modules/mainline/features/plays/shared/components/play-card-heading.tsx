import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * A Play card's words, the same on the Plays list, on Home and on the
 * Archived list: the Play's name in Baloo 2 (`title`, which may be a link),
 * on one line and cut when it runs long, and one line under it. The cover beside it says which game, so no line
 * repeats it. `eyebrow` is a word over the name, such as Home's "Continue".
 */
export const PlayCardHeading = ({
  children,
  className,
  eyebrow,
  title,
}: {
  className?: string;
  /* The quiet line under the name, such as the playtime or when it was archived. */
  children?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
}) => (
  <div className={cn("min-w-0", className)}>
    {eyebrow ? <p className="text-select-ink copy-label">{eyebrow}</p> : null}
    <h3 className="title-bar descender-room mt-0.5 truncate">{title}</h3>
    {children ? <p className="text-ink-2 copy-meta mt-1">{children}</p> : null}
  </div>
);

import type { ComponentProps, ReactNode } from "react";

import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { Link } from "@/shared/components/actions/link";
import { Card } from "@/shared/components/ui/card";
import { rowInteractionVariants } from "@/shared/components/ui/row-interaction";
import { cn } from "@/shared/utils/cn";

type PageRowContentProps = {
  /* One line under the name: what the page holds, or its answer. */
  description: ReactNode;
  icon: AppIconComponent;
  title: string;
};

/* A row's look, as a link or as a button. */
const pageRowClassName = cn(
  rowInteractionVariants({ interaction: "action" }),
  "grid min-h-16 w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-4 rounded-sm px-2.5 py-3 text-left",
);

const PageRowContent = ({ description, icon, title }: PageRowContentProps) => (
  <>
    <IconDisc size="lg">
      <AppIcon icon={icon} size="lg" />
    </IconDisc>
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="copy-strong">{title}</span>
      <span className="copy-meta text-ink-2">{description}</span>
    </span>
    <AppIcon icon={appIcons.actions.next} size="sm" className="text-ink-3" />
  </>
);

/* A row that opens a sheet or a dialog instead of a page (Offline data). */
export const PageRowButton = ({
  className,
  description,
  icon,
  title,
  ...props
}: PageRowContentProps &
  Omit<ComponentProps<"button">, "children" | "type">) => (
  <button
    type="button"
    data-slot="page-row"
    className={cn(pageRowClassName, className)}
    {...props}
  >
    <PageRowContent description={description} icon={icon} title={title} />
  </button>
);

/*
 * A page you go to from a list of them: its icon, its name, one line, and
 * an arrow onward (You's pages, the sections of Settings and of a Play's
 * settings on a phone).
 */
export const PageRow = ({
  className,
  href,
  onFollow,
  "data-tour": tour,
  ...content
}: PageRowContentProps & {
  className?: string;
  /* The name the tour points at it by. */
  "data-tour"?: string;
  href: string;
  /* Runs as the row is followed, such as marking that you left the app. */
  onFollow?: () => void;
}) => (
  <Link
    href={href}
    onClick={onFollow}
    data-slot="page-row"
    data-tour={tour}
    className={cn(pageRowClassName, className)}
  >
    <PageRowContent {...content} />
  </Link>
);

/* The rows in one card, named for a screen reader. */
export const PageRows = ({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) => (
  <Card className={cn("gap-0 p-0", className)}>
    <nav aria-label={label} className="flex flex-col px-2.5 py-1.5">
      {children}
    </nav>
  </Card>
);

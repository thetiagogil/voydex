import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Link } from "@/shared/components/link";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

type BackLinkProps = {
  className?: string;
  href: string;
  /* Says where it leads: Back home, Back to the app. */
  label: string;
};

/*
 * The way back from a step that stands alone, before the app or outside
 * it: an outlined button with the back arrow that says where it leads. The
 * log-in pages and the trainer step use it.
 */
export const BackLink = ({ className, href, label }: BackLinkProps) => (
  <Link
    href={href}
    className={buttonVariants({
      className: cn("w-fit shrink-0", className),
      variant: "secondary",
    })}
  >
    <AppIcon icon={appIcons.actions.back} inline="start" />
    {label}
  </Link>
);

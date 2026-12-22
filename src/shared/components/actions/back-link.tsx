import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Link } from "@/shared/components/actions/link";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

type BackLinkProps = {
  className?: string;
  href: string;
  /* Says where it leads: Back home, All Plays, Play settings. */
  label: string;
  /* `lg` beside a form's main action, which is `lg` too. */
  size?: "default" | "lg";
};

/*
 * The way back: an outlined button with the back arrow that says where it
 * leads. The log-in pages and the trainer step lead home with it, an
 * archived list back to its list, a Play's settings section back to all of
 * them.
 */
export const BackLink = ({
  className,
  href,
  label,
  size = "default",
}: BackLinkProps) => (
  <Link
    href={href}
    className={buttonVariants({
      className: cn("w-fit shrink-0", className),
      size,
      variant: "secondary",
    })}
  >
    <AppIcon icon={appIcons.actions.back} inline="start" />
    {label}
  </Link>
);

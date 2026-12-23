import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ButtonLink } from "@/shared/components/actions/button-link";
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
  <ButtonLink
    href={href}
    size={size}
    variant="secondary"
    className={cn("w-fit shrink-0", className)}
  >
    <AppIcon icon={appIcons.actions.back} inline="start" />
    {label}
  </ButtonLink>
);

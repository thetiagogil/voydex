import { Button } from "@/shared/components/ui/button";

/*
 * The way out on this device: the danger outline, inside its form. Log out
 * by default, Leave the app on You before you've logged in: both look the
 * same. Log out only asks (the Log out question does the rest, with its own
 * progress), so it never says it is logging out.
 */
export const SettingsLogOutButton = ({
  className,
  label = "Log out",
}: {
  className?: string;
  label?: "Leave the app" | "Log out";
}) => (
  <Button type="submit" variant="destructive" className={className}>
    {label}
  </Button>
);

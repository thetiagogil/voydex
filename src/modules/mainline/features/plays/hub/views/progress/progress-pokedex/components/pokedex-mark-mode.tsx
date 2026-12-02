import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SegmentedControl } from "@/shared/components/segmented-control";

import type { PokedexUpdateMode } from "../types";

const updateModeOptions = [
  {
    icon: <AppIcon icon={appIcons.product.caught} aria-hidden />,
    label: "Caught",
    value: "caught",
  },
  {
    icon: <AppIcon icon={appIcons.product.seen} aria-hidden />,
    label: "Seen",
    value: "seen",
  },
] as const;

/*
 * What a tap on a Pokédex card marks it as, Caught or Seen, for a Play that
 * tracks both (the Pokédex's toolbar, its dock on a phone, the phone's Mark
 * caught or seen).
 */
export const PokedexMarkModeControl = ({
  className,
  fullWidth = false,
  onValueChange,
  value,
}: {
  className?: string;
  /* The two share the width they're given (the phone's dock). */
  fullWidth?: boolean;
  onValueChange: (value: PokedexUpdateMode) => void;
  value: PokedexUpdateMode;
}) => (
  <SegmentedControl
    ariaLabel="Marking mode"
    className={className}
    fullWidth={fullWidth}
    onValueChange={onValueChange}
    options={updateModeOptions}
    value={value}
    variant="segment"
  />
);

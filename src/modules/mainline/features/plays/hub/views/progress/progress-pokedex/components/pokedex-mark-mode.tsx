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
 * tracks both (the Pokédex's toolbar, the phone's Mark caught or seen).
 */
export const PokedexMarkModeControl = ({
  onValueChange,
  value,
}: {
  onValueChange: (value: PokedexUpdateMode) => void;
  value: PokedexUpdateMode;
}) => (
  <SegmentedControl
    ariaLabel="Marking mode"
    onValueChange={onValueChange}
    options={updateModeOptions}
    value={value}
    variant="segment"
  />
);

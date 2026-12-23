import { RadioCard } from "@/shared/components/choices/radio-card";
import { RadioGroup } from "@/shared/components/ui/radio-group";

/*
 * A Play's status as one row each, a radio on the left: the Status dialog of
 * the Play's head and of its row in Plays, and Play settings on a phone,
 * where the five side by side don't fit.
 */
export const PlayStatusRadioGroup = ({
  "aria-labelledby": labelledBy,
  onValueChange,
  statuses,
  value,
}: {
  "aria-labelledby"?: string;
  onValueChange: (statusId: number) => void;
  statuses: readonly { id: number; name: string }[];
  value: number;
}) => (
  <RadioGroup
    aria-label={labelledBy ? undefined : "Status"}
    aria-labelledby={labelledBy}
    value={String(value)}
    onValueChange={(next) => onValueChange(Number(next))}
  >
    {statuses.map((status) => (
      <RadioCard
        key={status.id}
        value={String(status.id)}
        title={status.name}
      />
    ))}
  </RadioGroup>
);

import { Field, FieldContent, FieldLabel } from "@/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";

/*
 * A Play's status as one row each, a radio on the left: the Play head's
 * Status dialog, and Play settings on a phone, where the five side by side
 * don't fit.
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
      <FieldLabel key={status.id} className="cursor-pointer">
        {/* The radio's reach is the whole row, so a thumb anywhere on it counts. */}
        <Field orientation="horizontal" className="relative min-h-12 gap-3">
          <RadioGroupItem
            value={String(status.id)}
            className="static after:inset-0 after:z-10 max-md:after:inset-0"
          />
          <FieldContent>
            <span className="copy-strong">{status.name}</span>
          </FieldContent>
        </Field>
      </FieldLabel>
    ))}
  </RadioGroup>
);

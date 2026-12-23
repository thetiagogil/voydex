import type { ComponentProps, ReactNode } from "react";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/shared/components/ui/field";
import { RadioGroupItem } from "@/shared/components/ui/radio-group";
import { cn } from "@/shared/utils/cn";

type RadioCardProps = Omit<
  ComponentProps<typeof RadioGroupItem>,
  "children" | "className" | "title"
> & {
  className?: string;
  description?: ReactNode;
  /*
   * A picture above the title, both in the middle and the radio in the
   * corner, for choices that sit side by side (a first partner).
   */
  picture?: ReactNode;
  /* `lg` is 64px with its words centred, for cards that sit side by side. */
  size?: "default" | "lg";
  title: ReactNode;
};

/*
 * One choice of a `RadioGroup` as a card, its radio always showing, so the
 * pick reads without relying on the soft selected tint.
 */
export const RadioCard = ({
  className,
  description,
  picture,
  size = "default",
  title,
  ...radioProps
}: RadioCardProps) => {
  if (picture) {
    return (
      <FieldLabel className={cn("relative min-w-0 cursor-pointer", className)}>
        <Field className="items-center gap-2 px-1 py-3 text-center sm:px-2 sm:py-4">
          <span className="absolute top-2.5 left-2.5 flex w-auto">
            <RadioGroupItem {...radioProps} />
          </span>
          {picture}
          <span className="copy-strong max-w-full">{title}</span>
        </Field>
      </FieldLabel>
    );
  }

  return (
    <FieldLabel className={cn("cursor-pointer", className)}>
      <Field
        orientation="horizontal"
        className={cn(
          "relative gap-3",
          size === "lg"
            ? "min-h-16 has-[>[data-slot=field-content]]:items-center"
            : "min-h-12",
        )}
      >
        <RadioGroupItem
          {...radioProps}
          /* The radio's reach is the whole row, so a thumb anywhere on it counts. */
          className="static after:inset-0 after:z-10 max-md:after:inset-0"
        />
        <FieldContent>
          <span className="copy-strong">{title}</span>
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
        </FieldContent>
      </Field>
    </FieldLabel>
  );
};

"use client";

import type { ComponentProps } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import { cn } from "@/shared/utils/cn";

type SearchControlProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  "aria-label" | "className" | "onChange" | "type"
> & {
  ariaLabel: string;
  className?: string;
  inputClassName?: string;
  onChange?: ComponentProps<typeof InputGroupInput>["onChange"];
  onValueChange?: (value: string) => void;
};

export const SearchControl = ({
  ariaLabel,
  className,
  inputClassName,
  onChange,
  onValueChange,
  ...inputProps
}: SearchControlProps) => {
  return (
    /* A pill, like every field and every control on a toolbar. */
    <InputGroup className={className}>
      <InputGroupAddon>
        <AppIcon icon={appIcons.actions.search} aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        {...inputProps}
        type="search"
        aria-label={ariaLabel}
        /* Words too long for a narrow field end in "…", never a hard cut. */
        className={cn(
          "text-ellipsis [&::-webkit-search-cancel-button]:appearance-none",
          inputClassName,
        )}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.currentTarget.value);
        }}
      />
    </InputGroup>
  );
};

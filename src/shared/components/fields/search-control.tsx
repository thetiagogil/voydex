"use client";

import type { ComponentProps } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { useInFilterBar } from "@/shared/components/rows/filter-bar-controls";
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
  const inFilterBar = useInFilterBar();

  return (
    /*
     * A pill, like every field and every control on a toolbar. In a filter
     * bar it is 36px tall like the selects, tabs and buttons beside it, and
     * so is every search on a phone; elsewhere (a form's search, a sheet's)
     * it is a 48px field from 768px. On phones its field still takes a 44px
     * tap, reaching past the pill.
     */
    <InputGroup size={inFilterBar ? "sm" : "sm-phone"} className={className}>
      <InputGroupAddon>
        <AppIcon icon={appIcons.actions.search} aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        {...inputProps}
        type="search"
        aria-label={ariaLabel}
        /* Words too long for a narrow field end in "…", never a hard cut. */
        className={cn(
          "text-ellipsis max-md:h-11 [&::-webkit-search-cancel-button]:appearance-none",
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

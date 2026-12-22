import type { ReactNode } from "react";

import { toPokemonFormOption } from "@/modules/reference/features/pokemon/components/pokemon-form-menu";
import { formatShortFormName } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { FieldGrid } from "@/shared/components/fields/field-grid";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

import type { RuleWarning } from "@/modules/mainline/features/plays/shared/data/rule-checks";

import type { PokemonChoice } from "@/modules/mainline/features/plays/shared/utils/pokemon-choices";
import { RuleWarningsNote } from "@/modules/mainline/features/plays/shared/components/rule-warnings-note";

export type AddPokemonPlacement = "reserve" | "team";

/*
 * The picked Pokémon, laid out as a Plan's slot sheet: what the Play's
 * rules say about it (a warning that blocks nothing), its pattern when it
 * has looks to pick from (Vivillon, Unown), nickname and level, where it
 * goes (the team or the reserve) or whose place it takes, then its build,
 * which opens in place (`build`, the shared Build section).
 */
export const AddPokemonDetailsStep = ({
  build,
  error,
  focusLevel = false,
  id,
  level,
  nickname,
  onLevelChange,
  onNicknameChange,
  onPatternChange,
  onPlacementChange,
  onSubmit,
  picked,
  placement,
  replacesName,
  reserveIsFull,
  teamCount,
  warnings,
}: {
  /* The Build section; null when it replaces one (Edit records those). */
  build: ReactNode;
  error: string | null;
  /*
   * Opens with the level focused, on a phone: the Pokémon is picked, its
   * level is what is left to type.
   */
  focusLevel?: boolean;
  /* The sheet's `useId`; the form is `${id}-form`, so Add can submit it. */
  id: string;
  level: string;
  nickname: string;
  onLevelChange: (level: string) => void;
  onNicknameChange: (nickname: string) => void;
  /* Picks one of `picked.patterns`. */
  onPatternChange: (pattern: PokemonChoice) => void;
  onPlacementChange: (placement: AddPokemonPlacement) => void;
  onSubmit: () => void;
  picked: PokemonChoice;
  placement: AddPokemonPlacement;
  /* The Pokémon it replaces; null when it is added. */
  replacesName: string | null;
  reserveIsFull: boolean;
  teamCount: number;
  /* What the Play's rules say about this pick; it can still be added. */
  warnings: (RuleWarning & { key: string })[];
}) => {
  const teamIsFull = teamCount >= 6;

  return (
    <form
      id={`${id}-form`}
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <RuleWarningsNote warnings={warnings} />
      <SheetSection title="Nickname and level" aside="Optional">
        <FieldGrid>
          {picked.patterns.length ? (
            <Field>
              <FieldLabel htmlFor={`${id}-pattern`}>Pattern</FieldLabel>
              <SelectControl
                id={`${id}-pattern`}
                ariaLabel="Pattern"
                placeholder="Pattern"
                value={String(picked.formId)}
                onValueChange={(value) => {
                  const pattern = picked.patterns.find(
                    (item) => String(item.formId) === value,
                  );

                  if (pattern) onPatternChange(pattern);
                }}
                options={picked.patterns.map((pattern) =>
                  toPokemonFormOption({
                    imageUrl: pattern.imageUrl,
                    label: pattern.formName
                      ? formatShortFormName(
                          pattern.formName,
                          pattern.speciesName,
                        )
                      : pattern.speciesName,
                    name: pattern.formName ?? pattern.speciesName,
                    typeSlugs: [
                      pattern.primaryType?.slug,
                      pattern.secondaryType?.slug,
                    ],
                    value: String(pattern.formId),
                  }),
                )}
              />
            </Field>
          ) : null}
          <Field>
            <FieldLabel htmlFor={`${id}-nickname`}>Nickname</FieldLabel>
            <Input
              id={`${id}-nickname`}
              maxLength={100}
              autoComplete="off"
              placeholder={picked.speciesName}
              value={nickname}
              onChange={(event) => onNicknameChange(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-level`}>Level</FieldLabel>
            <Input
              id={`${id}-level`}
              autoFocus={focusLevel}
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              placeholder="Not recorded"
              value={level}
              onChange={(event) => onLevelChange(event.target.value)}
            />
          </Field>
        </FieldGrid>
      </SheetSection>
      {replacesName !== null ? (
        <SheetSection title="Replaces" aside={replacesName}>
          <p className="text-ink-2 copy-note">
            It takes {replacesName}&apos;s place, and {replacesName} is kept in
            History. Its nature, ability and moves can be added from Edit.
          </p>
        </SheetSection>
      ) : (
        <SheetSection
          title="Where it goes"
          aside={
            teamIsFull && reserveIsFull
              ? "Your team and reserve are both full"
              : teamIsFull
                ? "Your team is full, so it joins the reserve"
                : `The team has ${6 - teamCount} open ${6 - teamCount === 1 ? "slot" : "slots"}`
          }
        >
          {/* A switch among fields is a field: it fills its column. */}
          <FieldGrid>
            <SegmentedControl
              ariaLabel="Where it goes"
              variant="segment"
              fullWidth
              value={placement}
              onValueChange={onPlacementChange}
              options={[
                {
                  disabled: teamIsFull,
                  disabledReason: teamIsFull ? "Your team is full" : undefined,
                  label: "Team",
                  value: "team",
                },
                {
                  disabled: reserveIsFull,
                  disabledReason: reserveIsFull
                    ? "The reserve is full"
                    : undefined,
                  label: "Reserve",
                  value: "reserve",
                },
              ]}
            />
          </FieldGrid>
        </SheetSection>
      )}
      {build}
      {error ? <FieldError>{error}</FieldError> : null}
    </form>
  );
};

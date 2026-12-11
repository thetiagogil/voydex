"use client";

import { useRef } from "react";

import { MoveCategoryIcon } from "@/modules/reference/features/moves/components/move-category-icon";
import {
  MoveTip,
  type MoveTipMove,
} from "@/modules/reference/features/moves/components/move-tip";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { HoverInfo } from "@/shared/components/hover-info";
import { InternetNote } from "@/shared/components/needs-internet";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/shared/components/ui/combobox";
import type { BuildMoveOption } from "@/modules/mainline/shared/types";

export type MoveSlotOption = {
  /* Its figures as this game plays them. */
  accuracy?: number | null;
  power?: number | null;
  pp?: number | null;
  /* Physical, Special or Status. */
  category?: string | null;
  /* What the move does: a faint "i" in the list, and the field's hover. */
  info?: string | null;
  /*
   * How the Pokémon learns it here: the list's group ("Level up", "TM"),
   * the row's "Lv. 12" or "TM 08", and its place in the group.
   */
  learn?: {
    detail: string;
    label: string;
    methodOrder: number;
    order: number;
  } | null;
  label: string;
  typeName?: string | null;
  typeSlug?: string | null;
  value: string;
};

const emptyValue = "";

/* A learnset's moves as the picker lists them. */
export const toMoveSlotOptions = (
  moves: readonly BuildMoveOption[],
): MoveSlotOption[] =>
  moves.map((move) => ({
    accuracy: move.accuracy,
    category: move.damageClass,
    info: move.effect,
    learn: move.learn,
    label: move.name,
    power: move.power,
    pp: move.pp,
    typeName: move.typeName,
    typeSlug: move.typeSlug,
    value: String(move.id),
  }));

/* Whether a move has anything for a tip: what it does, or a figure. */
const hasMoveTip = (option: MoveSlotOption) =>
  Boolean(option.info) ||
  [option.power, option.accuracy, option.pp].some(
    (figure) => figure !== null && figure !== undefined,
  );

/* A move option as its tip shows it. */
const toMoveTipMove = (option: MoveSlotOption): MoveTipMove => ({
  accuracy: option.accuracy,
  category: option.category,
  effect: option.info,
  name: option.label,
  power: option.power,
  pp: option.pp,
  typeName: option.typeName,
  typeSlug: option.typeSlug,
});

/* Moves it knows that its learnset here doesn't list. */
const otherGroup = "Others it knows";

type MoveSlotGroup = { items: MoveSlotOption[]; value: string };

/*
 * The list as Codex groups a learnset: by how the move is learned, in the
 * methods' order, each group in its own order (level, then machine number),
 * then by name; the empty choice leads under no heading.
 */
export const groupMoveSlotOptions = (
  empty: MoveSlotOption,
  options: readonly MoveSlotOption[],
): MoveSlotGroup[] => {
  const groups = new Map<string, MoveSlotOption[]>();

  for (const option of options.toSorted(
    (left, right) =>
      (left.learn?.methodOrder ?? Number.MAX_SAFE_INTEGER) -
        (right.learn?.methodOrder ?? Number.MAX_SAFE_INTEGER) ||
      (left.learn?.order ?? 0) - (right.learn?.order ?? 0) ||
      left.label.localeCompare(right.label),
  )) {
    const key = option.learn?.label ?? otherGroup;

    groups.set(key, [...(groups.get(key) ?? []), option]);
  }

  return [
    { items: [empty], value: "" },
    ...[...groups].map(([value, items]) => ({ items, value })),
  ];
};

const toTypeSlug = (slug: string | null | undefined): PokemonTypeSlug | null =>
  slug && isPokemonTypeSlug(slug) ? slug : null;

const MoveType = ({ option }: { option: MoveSlotOption }) => {
  const type = toTypeSlug(option.typeSlug);

  return type ? (
    <PokemonTypeBadge
      type={type}
      display="icon"
      size="sm"
      label={option.typeName ?? type}
    />
  ) : null;
};

/*
 * v3 `.mvslot`: one of a Pokémon's four moves, tinted by the move's type,
 * with its slot number, type icon and name, and its category's icon
 * (Physical, Special or Status) at the end, all on one line. Its list groups the moves
 * by how they are learned, as Codex does. It opens a searchable list;
 * the first entry leaves the slot empty. Shared by a Play's roster editor
 * and the Team Planner's slot sheet.
 */
export const MoveSlotSelect = ({
  emptyLabel = "Empty move slot",
  onValueChange,
  options,
  slot,
  value,
}: {
  emptyLabel?: string;
  onValueChange: (value: string | null) => void;
  options: MoveSlotOption[];
  /* 1 to 4. */
  slot: number;
  value: string | null;
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const empty: MoveSlotOption = { label: emptyLabel, value: emptyValue };
  const groups = groupMoveSlotOptions(empty, options);
  const selected = options.find((option) => option.value === value) ?? null;
  const type = toTypeSlug(selected?.typeSlug);

  const field = (
    <Combobox
      items={groups}
      value={selected ?? empty}
      onValueChange={(option: MoveSlotOption | null) =>
        onValueChange(option?.value ? option.value : null)
      }
      itemToStringLabel={(option: MoveSlotOption) => option.label}
      itemToStringValue={(option: MoveSlotOption) => option.value}
      isItemEqualToValue={(left: MoveSlotOption, right: MoveSlotOption) =>
        left.value === right.value
      }
      autoHighlight
      onOpenChange={(open) => {
        if (open) {
          // After the list mounts; the sheet around it keeps focus otherwise.
          setTimeout(() => searchRef.current?.focus(), 0);
        }
      }}
    >
      <ComboboxTrigger
        aria-label={`Move ${slot}: ${selected?.label ?? emptyLabel}`}
        aria-description={selected?.info ?? undefined}
        style={getPokemonTypeCssVariables(type)}
        className="text-13 focus-ring flex h-13 w-full min-w-0 items-center gap-2 rounded-sm bg-[color-mix(in_oklab,var(--t)_12%,var(--surface-2))] px-3.5 text-left hover:bg-[color-mix(in_oklab,var(--t)_18%,var(--surface-2))]"
      >
        <span className="text-ink-3 copy-mark w-3 shrink-0 tabular-nums">
          {slot}
        </span>
        {selected ? (
          <>
            <MoveType option={selected} />
            <b className="min-w-0 truncate font-extrabold">{selected.label}</b>
            <MoveCategoryIcon
              damageClass={selected.category}
              className="ml-auto"
              tip={false}
            />
          </>
        ) : (
          <span className="text-ink-3 min-w-0 truncate font-semibold">
            {emptyLabel}
          </span>
        )}
      </ComboboxTrigger>
      {/* The search sits in the list and takes focus as it opens. */}
      <ComboboxContent className="min-w-80">
        <ComboboxInput
          ref={searchRef}
          showTrigger={false}
          placeholder="Search moves"
        />
        <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
        <ComboboxList className="max-h-96">
          {(group: MoveSlotGroup) => (
            <ComboboxGroup key={group.value} items={group.items}>
              {group.value ? (
                <ComboboxLabel>{group.value}</ComboboxLabel>
              ) : null}
              <ComboboxCollection>
                {(option: MoveSlotOption) => (
                  <ComboboxItem key={option.value} value={option}>
                    {option.value === emptyValue ? (
                      <span className="text-ink-3 font-semibold">
                        {option.label}
                      </span>
                    ) : (
                      <>
                        {/* How it's learned, as Codex's How column: "Lv. 12", "TM 08". */}
                        {option.learn ? (
                          <span className="text-ink-3 copy-mark w-11 shrink-0 tabular-nums">
                            {option.learn.detail}
                          </span>
                        ) : null}
                        <MoveType option={option} />
                        <span className="min-w-0 flex-1 truncate">
                          <HoverInfo
                            inline
                            side="right"
                            card={
                              hasMoveTip(option) ? (
                                <MoveTip move={toMoveTipMove(option)} />
                              ) : undefined
                            }
                          >
                            {option.label}
                          </HoverInfo>
                        </span>
                        <MoveCategoryIcon damageClass={option.category} />
                        {hasMoveTip(option) ? (
                          <>
                            {option.info ? (
                              <span className="sr-only">, {option.info}</span>
                            ) : null}
                            <ExplanatoryTip
                              inert
                              content={<MoveTip move={toMoveTipMove(option)} />}
                              triggerVariant="subtle"
                            />
                          </>
                        ) : null}
                      </>
                    )}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );

  /* A picked move shows what it does on hover, as the ability field does. */
  return (
    <HoverInfo
      card={
        selected && hasMoveTip(selected) ? (
          <MoveTip move={toMoveTipMove(selected)} />
        ) : undefined
      }
    >
      {field}
    </HoverInfo>
  );
};

/*
 * The four slots, two by two from the small breakpoint; each lists only
 * what the other slots haven't picked. Add Pokémon, Edit Pokémon and the
 * Team Planner's slot sheet. Before the game's moves are on the device it
 * says so, and keeps the slots only for a move already picked; a game
 * Voydex has no moves for says that instead.
 */
export const MoveSlotGrid = ({
  emptyLabel,
  movesOnDevice = true,
  onValueChange,
  options,
  values,
}: {
  emptyLabel?: string;
  /* False while the game's moves haven't downloaded. */
  movesOnDevice?: boolean;
  onValueChange: (index: number, value: string | null) => void;
  options: readonly MoveSlotOption[];
  /* One per slot, in order; null for an empty one. */
  values: readonly (string | null)[];
}) => (
  <div className="grid gap-2">
    {movesOnDevice ? null : (
      <InternetNote
        offline="This game's moves download the next time you're online."
        online="This game's moves are downloading. They show here once they're in."
      />
    )}
    {movesOnDevice && !options.length ? (
      <p className="text-ink-2 copy-note">
        Voydex doesn&apos;t have its moves for this game yet.
      </p>
    ) : null}
    {options.length ? (
      <div className="grid gap-2 sm:grid-cols-2">
        {values.map((value, index) => (
          <MoveSlotSelect
            key={index}
            slot={index + 1}
            emptyLabel={emptyLabel}
            value={value}
            onValueChange={(next) => onValueChange(index, next)}
            options={options.filter(
              (option) =>
                option.value === value || !values.includes(option.value),
            )}
          />
        ))}
      </div>
    ) : null}
  </div>
);

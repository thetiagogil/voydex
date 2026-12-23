"use client";

import { Link } from "@/shared/components/actions/link";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { formatRuleLabel } from "@/modules/mainline/shared/data/challenge-rule-options";
import type { LibraryChoice } from "@/modules/mainline/shared/types";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ChoiceChip } from "@/shared/components/choices/choice-chip";
import { RemovableChip } from "@/shared/components/labels/removable-chip";
import { Button } from "@/shared/components/ui/button";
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
import { menuOptionShapeClassName } from "@/shared/components/ui/menu-surface";
import { Spinner } from "@/shared/components/ui/spinner";
import { OptionTip } from "@/shared/components/tips/option-tip";
import {
  TipBody,
  TipCard,
  TipHead,
  TipNamed,
  TipRow,
  TipRows,
  TipScroll,
} from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";
import { plural } from "@/shared/utils/plural";

export type LibraryCreateResult =
  | { choice: LibraryChoice; status: "success" }
  | { message: string; status: "error" };

/* A group of choices picked in one go, such as a preset of rules. */
export type LibraryChoiceBundle = {
  choiceIds: string[];
  description?: string | null;
  id: string;
  name: string;
};

type PickerItem = LibraryChoice & {
  /* A bundle's choices: picking it adds them all. */
  bundle?: string[];
  isNew?: boolean;
};

type PickerGroup = { items: PickerItem[]; value: string };

/* Searching ignores case and accents, so "pokemon" finds "Pokémon". */
const toSearchText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const newItemId = "new";

/* The most rows a preset's tip draws, so the card fits a short window. */
const bundleTipRows = 8;

/*
 * A preset's tip: each of its rules with what it does, and which of them
 * the Play already keeps. How many they are is on the preset's row, so the
 * card doesn't count them again. A preset longer than the card names the
 * rest on its last row, and the rows scroll where the screen leaves less
 * room.
 */
export const BundleTip = ({
  choices,
  keptIds,
  name,
}: {
  choices: readonly LibraryChoice[];
  keptIds: readonly string[];
  name: string;
}) => {
  const shown =
    choices.length > bundleTipRows
      ? choices.slice(0, bundleTipRows - 1)
      : choices;
  const rest = choices.slice(shown.length);

  return (
    <TipCard width="lg">
      <TipHead name={name} />
      <TipBody>
        {/* On a phone the card opens over the list: its rows scroll to fit. */}
        <TipScroll className="max-h-[calc(var(--available-height)-(--spacing(24)))]">
          <TipRows>
            {shown.map((choice) => (
              <TipRow
                key={choice.id}
                name={choice.name}
                detail={choice.description}
                chip={keptIds.includes(choice.id) ? "Added" : undefined}
                tone="plain"
              />
            ))}
            {rest.length ? (
              <TipRow
                name={`And ${rest.length} more`}
                detail={rest.map((choice) => choice.name).join(", ")}
              />
            ) : null}
          </TipRows>
        </TipScroll>
      </TipBody>
    </TipCard>
  );
};

/*
 * The rules or tags a Play keeps, as chips (the corner × takes one off this
 * Play only), then "+ Add": a picker of the rest of your
 * Library with a search. A name nothing has yet offers Create, which makes
 * it in your Library and adds it here; the foot links to the Library, where
 * names are fixed and deleted for good. A choice with options (Monotype's
 * type) opens them from its chip, and right after it's added. In the list
 * a choice that explains itself opens what it asks from its row, and a
 * preset its rules, each with what it does (`OptionTip`).
 */
export const LibraryChoiceField = ({
  addLabel,
  bundles = [],
  choices,
  disabled = false,
  label,
  noun,
  onChange,
  onCreate,
  renderOptions,
  selectedIds,
  showLibraryLink = true,
}: {
  /* The chip's words, such as "Add rule". */
  addLabel: string;
  /* Groups listed first (presets): picking one adds all its choices. */
  bundles?: LibraryChoiceBundle[];
  /* Everything you can pick, picked or not. */
  choices: LibraryChoice[];
  disabled?: boolean;
  /* The group's name, such as "Challenge rules". */
  label: string;
  /* "rule" or "tag". */
  noun: "rule" | "tag";
  onChange: (ids: string[]) => void;
  /* Makes a new one in your Library (or finds yours by that name). */
  onCreate: (name: string) => Promise<LibraryCreateResult>;
  /* The form for a picked choice's options, for choices with `hasOptions`. */
  renderOptions?: (choice: LibraryChoice) => ReactNode;
  selectedIds: string[];
  /*
   * "Manage in Library" at the picker's foot; off inside a dialog (New
   * Play), which leaving would lose.
   */
  showLibraryLink?: boolean;
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [created, setCreated] = useState<LibraryChoice[]>([]);
  const [isCreating, startCreating] = useTransition();
  /* The choice whose options are open; kept while the overlay closes. */
  const [optionsChoice, setOptionsChoice] = useState<LibraryChoice | null>(
    null,
  );
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  /* Ones made here stay pickable until the page reads them back. */
  const known = [
    ...choices,
    ...created.filter((item) => !choices.some(({ id }) => id === item.id)),
  ];
  const byId = new Map(known.map((choice) => [choice.id, choice]));
  const selected = selectedIds.flatMap((id) => byId.get(id) ?? []);
  const name = query.trim().replace(/\s+/g, " ");
  const isTaken = known.some(
    (choice) => toSearchText(choice.name) === toSearchText(name),
  );
  const bundleItems: PickerItem[] = bundles.flatMap((bundle) => {
    const missing = bundle.choiceIds.filter(
      (id) => byId.has(id) && !selectedIds.includes(id),
    );

    return missing.length
      ? [
          {
            bundle: bundle.choiceIds,
            description:
              bundle.description ??
              bundle.choiceIds
                .flatMap((id) => byId.get(id)?.name ?? [])
                .join(", "),
            id: `bundle:${bundle.id}`,
            name: bundle.name,
          },
        ]
      : [];
  });
  const choiceItems: PickerItem[] = [
    ...known.filter((choice) => !selectedIds.includes(choice.id)),
    ...(name && !isTaken ? [{ id: newItemId, isNew: true, name }] : []),
  ];
  /* With presets to offer, the list reads in two groups: presets, then rules. */
  const groups: PickerGroup[] | null = bundleItems.length
    ? [
        { items: bundleItems, value: "Presets" },
        { items: choiceItems, value: noun === "rule" ? "Rules" : "Tags" },
      ]
    : null;
  const isBusy = disabled || isCreating;

  const hasOptions = (choice: LibraryChoice) =>
    Boolean(renderOptions && choice.hasOptions);

  const openOptions = (choice: LibraryChoice) => {
    setOptionsChoice(choice);
    setIsOptionsOpen(true);
  };

  const add = (choice: LibraryChoice) => {
    if (!selectedIds.includes(choice.id)) {
      onChange([...selectedIds, choice.id]);

      if (hasOptions(choice)) openOptions(choice);
    }
  };

  /*
   * A bundle adds the choices this field doesn't keep yet, then opens the
   * options of the first that still needs a pick (Monotype's type).
   */
  const addBundle = (choiceIds: string[]) => {
    const added = choiceIds.filter(
      (id) => byId.has(id) && !selectedIds.includes(id),
    );

    onChange([...selectedIds, ...added]);

    const waiting = added
      .map((id) => byId.get(id))
      .find((choice) => choice?.needsOptions && hasOptions(choice));

    if (waiting) openOptions(waiting);
  };

  const getItemCard = (item: PickerItem) => {
    if (item.bundle) {
      return (
        <BundleTip
          /* In the order the list below shows them. */
          choices={known.filter((choice) => item.bundle?.includes(choice.id))}
          keptIds={selectedIds}
          name={item.name}
        />
      );
    }

    return item.description ? (
      <TipNamed name={item.name}>{item.description}</TipNamed>
    ) : undefined;
  };

  const renderItem = (item: PickerItem) => (
    <OptionTip
      key={item.id}
      card={item.isNew ? undefined : getItemCard(item)}
      row={
        <ComboboxItem
          value={item}
          check={false}
          /* A preset's count is in its row, so it is in its name too. */
          aria-label={
            item.isNew
              ? undefined
              : item.bundle
                ? `${item.name}, ${plural(item.bundle.length, noun, `${noun}s`)}`
                : item.name
          }
          aria-description={item.description ?? undefined}
        />
      }
    >
      {item.isNew ? (
        <span className="flex min-w-0 items-center gap-2">
          <AppIcon icon={appIcons.actions.create} size="sm" />
          <span className="truncate">Create “{item.name}”</span>
        </span>
      ) : (
        <span className="min-w-0 flex-1 truncate">
          {/* A real space, so the row reads as its name says it. */}
          {item.name}{" "}
          {item.bundle ? (
            <span className="text-ink-3 copy-meta ml-1">
              {plural(item.bundle.length, noun, `${noun}s`)}
            </span>
          ) : null}
        </span>
      )}
    </OptionTip>
  );

  const create = (newName: string) =>
    startCreating(async () => {
      const result = await onCreate(newName);

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      setCreated((current) => [...current, result.choice]);
      add(result.choice);
    });

  return (
    /* 12px apart: each tag's corner × reaches 10px past its edge. */
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-3"
    >
      {selected.map((choice) => {
        const chipLabel = formatRuleLabel(choice.name, choice.detail ?? null);

        return (
          <RemovableChip
            key={choice.id}
            disabled={isBusy}
            removeLabel={`Remove ${choice.name}`}
            onRemove={() =>
              onChange(selectedIds.filter((value) => value !== choice.id))
            }
          >
            {hasOptions(choice) ? (
              <button
                type="button"
                disabled={isBusy}
                aria-label={`${chipLabel}: change options`}
                onClick={() => openOptions(choice)}
                className="focus-ring -mx-4 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 font-bold"
              >
                {chipLabel}
                <AppIcon icon={appIcons.actions.edit} size="sm" />
              </button>
            ) : (
              chipLabel
            )}
          </RemovableChip>
        );
      })}
      <Combobox
        items={groups ?? choiceItems}
        value={null}
        inputValue={query}
        onInputValueChange={setQuery}
        open={isOpen}
        onOpenChange={(open) => {
          /* One at a time: the new one is still being made. */
          if (open && isCreating) return;

          setIsOpen(open);

          if (!open) setQuery("");
        }}
        onValueChange={(item: PickerItem | null) => {
          if (!item) return;

          if (item.isNew) {
            create(item.name);
          } else if (item.bundle) {
            addBundle(item.bundle);
          } else {
            add(item);
          }

          setIsOpen(false);
          setQuery("");
        }}
        itemToStringLabel={(item: PickerItem) => item.name}
        itemToStringValue={(item: PickerItem) => item.id}
        filter={(item: PickerItem, search: string) =>
          Boolean(item.isNew) ||
          toSearchText(item.name).includes(toSearchText(search))
        }
        autoHighlight
      >
        <ComboboxTrigger
          showChevron={false}
          /* Never while a new one is made: it holds the focus meanwhile. */
          disabled={disabled}
          aria-label={addLabel}
          aria-busy={isCreating || undefined}
          render={<ChoiceChip variant="add">{addLabel}</ChoiceChip>}
        >
          {isCreating ? (
            <>
              <Spinner className="size-3.5" />
              Adding
            </>
          ) : (
            addLabel
          )}
        </ComboboxTrigger>
        <ComboboxContent
          aria-label={addLabel}
          className="w-72 max-w-[calc(100vw-2rem)]"
        >
          <ComboboxInput
            aria-label={`Search or name a new ${noun}`}
            placeholder={`Search or name a new ${noun}`}
            showTrigger={false}
          />
          <ComboboxEmpty>{`Type a name to make a new ${noun}.`}</ComboboxEmpty>
          <ComboboxList>
            {groups
              ? (group: PickerGroup) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    <ComboboxLabel>{group.value}</ComboboxLabel>
                    <ComboboxCollection>{renderItem}</ComboboxCollection>
                  </ComboboxGroup>
                )
              : renderItem}
          </ComboboxList>
          {showLibraryLink ? (
            <>
              <div aria-hidden className="bg-line mx-2 my-1 h-px" />
              <Link
                href={appRoutes.mainlineLibraryTab(
                  noun === "rule" ? "rules" : "tags",
                )}
                className={cn(
                  menuOptionShapeClassName,
                  "text-ink-2 hover:text-ink hover:bg-hover focus-ring-inset font-bold",
                )}
              >
                <AppIcon icon={appIcons.views.mainline.library} size="sm" />
                Manage in Library
              </Link>
            </>
          ) : null}
        </ComboboxContent>
      </Combobox>
      {renderOptions ? (
        <OverlayDialog
          open={isOptionsOpen}
          onOpenChange={setIsOptionsOpen}
          title={optionsChoice?.name ?? ""}
          description={optionsChoice?.description ?? undefined}
          footer={
            <Button type="button" onClick={() => setIsOptionsOpen(false)}>
              Done
            </Button>
          }
        >
          {optionsChoice ? renderOptions(optionsChoice) : null}
        </OverlayDialog>
      ) : null}
    </div>
  );
};

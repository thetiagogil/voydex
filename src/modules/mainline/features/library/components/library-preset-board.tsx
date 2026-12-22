"use client";

import { useState, type DragEvent, type ReactNode } from "react";

import {
  orderPresetRules,
  putPresetRule,
  takePresetRule,
} from "@/modules/mainline/features/library/data/preset-board";
import type {
  LibraryRule,
  LibraryRuleKind,
} from "@/modules/mainline/features/library/types";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { CheckboxCard } from "@/shared/components/choices/checkbox-card";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/utils/cn";

const dragType = "application/x-voydex-rule";

/*
 * One rule on the board, read like a preset's rule list: its handle, its
 * name over what it asks (its kind when it asks nothing written), then its
 * buttons.
 */
const BoardRule = ({
  actions,
  onDragStart,
  rule,
}: {
  actions: ReactNode;
  onDragStart: (event: DragEvent) => void;
  rule: LibraryRule;
}) => (
  <li
    draggable
    onDragStart={onDragStart}
    /*
     * Its own layer (`translate3d`), so the browser's drag picture is just
     * the rounded row, not the square of the column behind its corners.
     */
    className="plain-card flex min-h-12 transform-[translate3d(0,0,0)] cursor-grab items-center gap-2 rounded-lg py-1.5 pr-1.5 pl-2 active:cursor-grabbing"
  >
    <AppIcon
      icon={appIcons.actions.dragHandle}
      size="sm"
      className="text-ink-3 shrink-0"
    />
    <span className="grid min-w-0 flex-1 gap-0.5 py-1">
      <span className="text-ink copy-strong">{rule.name}</span>
      <span className="text-ink-2 copy-note">
        {rule.description ?? rule.kind.name}
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-0.5">{actions}</span>
  </li>
);

/* A column of the board, and where a rule dropped on it lands. */
const BoardColumn = ({
  children,
  count,
  empty,
  isTarget,
  label,
  onDragLeave,
  onDragOver,
  onDrop,
}: {
  children: ReactNode;
  count: number;
  empty: string;
  isTarget: boolean;
  label: string;
  onDragLeave: () => void;
  onDragOver: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
}) => (
  <section
    aria-label={label}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
    className={cn(
      "bg-surface-2 flex min-w-0 flex-col gap-2 rounded-2xl p-3 transition-colors",
      isTarget && "bg-select-soft",
    )}
  >
    <h4 className="text-ink-2 copy-label px-1">
      {label} <span className="text-ink-3 tabular-nums">{count}</span>
    </h4>
    {count ? (
      <ul className="grid gap-2">{children}</ul>
    ) : (
      <p className="empty-slot text-ink-3 copy-note rounded-lg px-3 py-4 text-center">
        {empty}
      </p>
    )}
  </section>
);

/*
 * A phone's preset: every rule as one list to tick, by kind then name, the
 * ticked ones in the preset. No board and no dragging.
 */
const PresetChecklist = ({
  kinds,
  onChange,
  ruleIds,
  rules,
}: {
  kinds: LibraryRuleKind[];
  onChange: (ruleIds: string[]) => void;
  ruleIds: string[];
  rules: LibraryRule[];
}) => {
  const ordered = orderPresetRules(
    rules.map((rule) => rule.id),
    rules,
    kinds,
  );
  const groups = kinds
    .map((kind) => ({
      kind,
      rules: ordered.filter((rule) => rule.kind.id === kind.id),
    }))
    .filter((group) => group.rules.length);
  const kindIds = new Set(kinds.map((kind) => kind.id));
  const unsorted = ordered.filter((rule) => !kindIds.has(rule.kind.id));

  return (
    <div className="grid gap-4">
      <p className="text-ink-2 copy-note" aria-live="polite">
        {ruleIds.length
          ? `${ruleIds.length} ${ruleIds.length === 1 ? "rule" : "rules"} in this preset`
          : "No rules in this preset yet"}
      </p>
      {[
        ...groups,
        ...(unsorted.length ? [{ kind: null, rules: unsorted }] : []),
      ].map((group) => (
        <section
          key={group.kind?.id ?? "other"}
          aria-label={group.kind?.name ?? "Other rules"}
          className="grid gap-2"
        >
          {group.kind ? (
            <h4 className="text-ink-2 copy-label px-1">{group.kind.name}</h4>
          ) : null}
          <ul className="grid gap-2">
            {group.rules.map((rule) => {
              const checked = ruleIds.includes(rule.id);

              return (
                <li key={rule.id}>
                  <CheckboxCard
                    id={`preset-rule-${rule.id}`}
                    checked={checked}
                    onCheckedChange={(next) =>
                      onChange(
                        next
                          ? putPresetRule(ruleIds, rule.id)
                          : takePresetRule(ruleIds, rule.id),
                      )
                    }
                    title={rule.name}
                    description={rule.description ?? undefined}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};

/*
 * A preset's rules (#84). From 768px a board: the rules in it beside the
 * rules you can add, each shown by kind then name. Drag a rule across to
 * put it in or take it out; with a keyboard, each rule's button does the
 * same. A phone shows one list to tick instead (`PresetChecklist`).
 */
export const LibraryPresetBoard = (props: {
  /* The rule kinds in their order, to group the rules. */
  kinds: LibraryRuleKind[];
  onChange: (ruleIds: string[]) => void;
  /* The rules in the preset. */
  ruleIds: string[];
  /* Every rule you can put in a preset. */
  rules: LibraryRule[];
}) =>
  useIsMobile() ? <PresetChecklist {...props} /> : <PresetBoard {...props} />;

const PresetBoard = ({
  kinds,
  onChange,
  ruleIds,
  rules,
}: {
  /* The rule kinds in their order, to group the rules. */
  kinds: LibraryRuleKind[];
  onChange: (ruleIds: string[]) => void;
  /* The rules in the preset. */
  ruleIds: string[];
  /* Every rule you can put in a preset. */
  rules: LibraryRule[];
}) => {
  const [target, setTarget] = useState<"in" | "out" | null>(null);
  const inPreset = orderPresetRules(ruleIds, rules, kinds);
  const toAdd = orderPresetRules(
    rules.filter((rule) => !ruleIds.includes(rule.id)).map((rule) => rule.id),
    rules,
    kinds,
  );
  const dragStart = (ruleId: string) => (event: DragEvent) => {
    event.dataTransfer.setData(dragType, ruleId);
    event.dataTransfer.effectAllowed = "move";
  };
  const over = (column: "in" | "out") => (event: DragEvent) => {
    if (event.dataTransfer.types.includes(dragType)) {
      event.preventDefault();
      setTarget(column);
    }
  };
  const dropOn = (column: "in" | "out") => (event: DragEvent) => {
    const ruleId = event.dataTransfer.getData(dragType);

    setTarget(null);

    if (!ruleId) return;

    event.preventDefault();
    onChange(
      column === "in"
        ? putPresetRule(ruleIds, ruleId)
        : takePresetRule(ruleIds, ruleId),
    );
  };

  return (
    /* Side by side only where both columns have room for a rule's name. */
    <div className="@container">
      <div className="grid gap-3 @2xl:grid-cols-2">
        <BoardColumn
          label="In this preset"
          count={inPreset.length}
          empty="Drag rules here, or add them from the list."
          isTarget={target === "in"}
          onDragOver={over("in")}
          onDragLeave={() => setTarget(null)}
          onDrop={dropOn("in")}
        >
          {inPreset.map((rule) => (
            <BoardRule
              key={rule.id}
              rule={rule}
              onDragStart={dragStart(rule.id)}
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={`Take ${rule.name} out`}
                  onClick={() => onChange(takePresetRule(ruleIds, rule.id))}
                >
                  <AppIcon icon={appIcons.actions.clear} />
                </Button>
              }
            />
          ))}
        </BoardColumn>
        <BoardColumn
          label="Add rules"
          count={toAdd.length}
          empty="Every rule is in this preset."
          isTarget={target === "out"}
          onDragOver={over("out")}
          onDragLeave={() => setTarget(null)}
          onDrop={dropOn("out")}
        >
          {toAdd.map((rule) => (
            <BoardRule
              key={rule.id}
              rule={rule}
              onDragStart={dragStart(rule.id)}
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={`Add ${rule.name}`}
                  onClick={() => onChange(putPresetRule(ruleIds, rule.id))}
                >
                  <AppIcon icon={appIcons.actions.create} />
                </Button>
              }
            />
          ))}
        </BoardColumn>
      </div>
    </div>
  );
};

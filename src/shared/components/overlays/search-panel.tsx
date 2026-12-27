"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Link } from "@/shared/components/actions/link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { MenuOptionContent } from "@/shared/components/overlays/menu-option-content";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { PhoneBarButton } from "@/shared/components/page/phone-title-bar";
import { Button } from "@/shared/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import {
  menuGroupLabelClassName,
  menuOptionShapeClassName,
} from "@/shared/components/ui/menu-surface";
import { cn } from "@/shared/utils/cn";

/* Letters of a text to mark, from `start` up to `end`. */
type MarkRange = readonly [start: number, end: number];

/*
 * A name with the letters you typed in blue, so you see why it was found.
 * On the row the keyboard is on the blue is the darker one, which the
 * row's tint needs to stay readable.
 */
export const SearchMarkedText = ({
  marks,
  text,
}: {
  marks: readonly MarkRange[];
  text: string;
}) => {
  const parts: ReactNode[] = [];
  let at = 0;

  for (const [start, end] of marks) {
    if (start > at) parts.push(text.slice(at, start));

    parts.push(
      <mark
        key={start}
        className="text-calm in-data-highlighted:text-calm-ink bg-transparent"
      >
        {text.slice(start, end)}
      </mark>,
    );
    at = end;
  }

  if (at < text.length) parts.push(text.slice(at));

  return parts;
};

export type SearchPanelRow = {
  href: string;
  key: string;
  /* Its picture, on the row's 36px tile. */
  leading: ReactNode;
  /* Placement only, for a picture that brings its own ground. */
  leadingClassName?: string;
  /* The grey line under the name. */
  line: ReactNode;
  /* Marks right after the grey line, such as a Pokémon's types. */
  lineEnd?: ReactNode;
  title: ReactNode;
};

export type SearchPanelGroup = {
  key: string;
  /*
   * Quiet words at the heading's end that show the rest of the group in
   * place, such as "All 9", and fold it again while `open`.
   */
  more?: { label: string; onPress: () => void; open: boolean };
  rows: readonly SearchPanelRow[];
  title: string;
};

type SearchPanelProps = {
  /* What the panel says when it has no rows. */
  empty: ReactNode;
  groups: readonly SearchPanelGroup[];
  /* The panel's name, and its field's. */
  label: string;
  /* A line over the rows, such as "Closest names". */
  note?: ReactNode;
  onOpenChange: (open: boolean) => void;
  /* A row was opened, here or in a new tab. */
  onPick?: (row: SearchPanelRow) => void;
  onValueChange: (value: string) => void;
  open: boolean;
  placeholder: string;
  value: string;
};

/*
 * The app's search: one field over grouped rows, each a link to its page.
 * From 640px it hangs near the top over the page, so the field stays put
 * while the rows change; on a phone it fills the screen, the field on the
 * red bar beside the way back. The cursor stays in the field: ↑ and ↓ move
 * along the rows, Enter opens the marked one (with ⌘ or Ctrl, in a new tab,
 * and the panel stays), Esc closes and focus returns to where it was.
 */
export const SearchPanel = ({
  empty,
  groups,
  label,
  note,
  onOpenChange,
  onPick,
  onValueChange,
  open,
  placeholder,
  value,
}: SearchPanelProps) => {
  const id = useId();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rows = groups.flatMap((group) => group.rows);
  const [markedKey, setMarkedKey] = useState<string | null>(null);
  /* The first row until you move, and again once the marked row is gone. */
  const marked = rows.find((row) => row.key === markedKey) ?? rows[0];
  const optionId = (key: string) => `${id}-row-${key}`;
  const markedId = marked ? optionId(marked.key) : undefined;
  /* Only the keyboard scrolls the list: a pointer is already on its row. */
  const scrollToMarked = useRef(false);

  useEffect(() => {
    if (!scrollToMarked.current || !markedId) return;

    scrollToMarked.current = false;
    document.getElementById(markedId)?.scrollIntoView({ block: "nearest" });
  }, [markedId]);

  const pick = (row: SearchPanelRow, newTab: boolean) => {
    onPick?.(row);

    if (newTab) {
      window.open(row.href, "_blank", "noopener");
    } else {
      onOpenChange(false);
      router.push(row.href);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!rows.length) return;

      event.preventDefault();

      const at = marked ? rows.indexOf(marked) : -1;
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = rows[(at + step + rows.length) % rows.length];

      scrollToMarked.current = true;
      setMarkedKey(next?.key ?? null);
    } else if (event.key === "Enter" && marked) {
      event.preventDefault();
      pick(marked, event.metaKey || event.ctrlKey);
    }
  };

  return (
    <OverlayDialog
      bare
      label={label}
      open={open}
      onOpenChange={onOpenChange}
      fullScreenOnPhone
      placement="top"
      initialFocus={inputRef}
      className="flex flex-col overflow-hidden sm:max-h-[min(40rem,calc(100dvh-7.5rem))] sm:max-w-160"
    >
      <div className="max-sm:bg-band-deep shrink-0 max-sm:pt-[env(safe-area-inset-top)] max-sm:[--bar-hover:rgb(255_255_255/0.18)] max-sm:[--focus:var(--surface)]">
        <div className="sm:border-line flex items-center gap-1 max-sm:h-(--bar-h) max-sm:px-3 sm:border-b sm:px-4 sm:pt-4 sm:pb-3">
          <PhoneBarButton
            icon={appIcons.actions.back}
            label={`Close ${label.toLowerCase()}`}
            className="-ml-1.5 sm:hidden"
            onClick={() => onOpenChange(false)}
          />
          <InputGroup>
            <InputGroupAddon>
              <AppIcon icon={appIcons.actions.search} aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              type="search"
              role="combobox"
              aria-label={label}
              aria-autocomplete="list"
              aria-expanded
              aria-controls={`${id}-rows`}
              aria-activedescendant={markedId}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={placeholder}
              value={value}
              className="text-ellipsis [&::-webkit-search-cancel-button]:appearance-none"
              onChange={(event) => {
                setMarkedKey(null);
                listRef.current?.scrollTo({ top: 0 });
                onValueChange(event.currentTarget.value);
              }}
              onKeyDown={handleKeyDown}
            />
            <InputGroupAddon align="inline-end">
              {value ? (
                <InputGroupButton
                  aria-label="Clear"
                  onClick={() => {
                    onValueChange("");
                    inputRef.current?.focus();
                  }}
                >
                  <AppIcon icon={appIcons.actions.clear} />
                </InputGroupButton>
              ) : (
                <kbd className="key-cap copy-mark max-sm:hidden">Esc</kbd>
              )}
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>
      <div
        ref={listRef}
        id={`${id}-rows`}
        role="listbox"
        aria-label={label}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-1 pb-3"
      >
        {note ? (
          <p className="copy-note text-ink-2 px-2 pt-3 pb-1">{note}</p>
        ) : null}
        {rows.length
          ? groups.map((group) => (
              <div
                key={group.key}
                role="group"
                aria-labelledby={`${id}-group-${group.key}`}
              >
                <div className="flex min-h-11 items-end justify-between gap-3 pr-1">
                  <p
                    id={`${id}-group-${group.key}`}
                    className={menuGroupLabelClassName}
                  >
                    {group.title}
                  </p>
                  {group.more ? (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-expanded={group.more.open}
                      onClick={() => {
                        group.more?.onPress();
                        /* Back to the field, where ↑, ↓ and typing work. */
                        inputRef.current?.focus();
                      }}
                    >
                      {group.more.label}
                      <AppIcon
                        icon={appIcons.actions.expand}
                        inline="end"
                        className={cn(
                          "transition-transform motion-reduce:transition-none",
                          group.more.open && "rotate-180",
                        )}
                      />
                    </Button>
                  ) : null}
                </div>
                {group.rows.map((row) => {
                  const isMarked = row === marked;

                  return (
                    <Link
                      key={row.key}
                      id={optionId(row.key)}
                      role="option"
                      aria-selected={isMarked}
                      data-highlighted={isMarked ? "" : undefined}
                      tabIndex={-1}
                      href={row.href}
                      className={cn(
                        menuOptionShapeClassName,
                        "text-ink data-highlighted:bg-hover scroll-my-2 pr-3 outline-hidden transition-colors",
                      )}
                      onPointerMove={() => {
                        if (!isMarked) setMarkedKey(row.key);
                      }}
                      onClick={(event) => {
                        onPick?.(row);

                        /* A plain click leaves for the page; the rest open a tab. */
                        if (
                          !event.metaKey &&
                          !event.ctrlKey &&
                          !event.shiftKey
                        ) {
                          onOpenChange(false);
                        }
                      }}
                    >
                      <MenuOptionContent
                        leading={row.leading}
                        leadingClassName={row.leadingClassName}
                        title={row.title}
                        description={
                          row.lineEnd ? (
                            <span className="flex items-center gap-2">
                              <span className="truncate">{row.line}</span>
                              {row.lineEnd}
                            </span>
                          ) : (
                            row.line
                          )
                        }
                        trailing={
                          /* The marked row shows the key that opens it; a phone has none. */
                          isMarked ? (
                            <kbd className="key-cap copy-mark max-sm:hidden">
                              ↵
                            </kbd>
                          ) : null
                        }
                      />
                    </Link>
                  );
                })}
              </div>
            ))
          : empty}
      </div>
    </OverlayDialog>
  );
};

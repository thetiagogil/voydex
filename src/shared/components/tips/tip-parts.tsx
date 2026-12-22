import { Children, type CSSProperties, type ReactNode } from "react";

import {
  getLitGradeCount,
  GradePart,
} from "@/shared/components/labels/grade-scale";
import { TipScope } from "@/shared/components/tips/tip-scope";
import { cn } from "@/shared/utils/cn";

export type TipTone = "danger" | "ok" | "warn";

/* A chip is a number or word on a solid tone; without one it is a quiet fact. */
const toneChipClassNames: Record<TipTone | "plain", string> = {
  danger: "bg-danger-deep text-white",
  ok: "bg-ok-deep text-white",
  plain: "bg-surface-2 text-ink",
  warn: "bg-warn text-ink",
};

const toneDotClassNames: Record<TipTone, string> = {
  danger: "bg-danger",
  ok: "bg-ok",
  warn: "bg-warn",
};

/*
 * `fit` hugs a head with no inside (a Pokémon, a type), growing on a computer
 * so a long form name and both types keep to their lines; the rest are fixed.
 */
const widthClassNames = {
  fit: "w-fit max-w-72 md:max-w-96",
  lg: "w-80",
  md: "w-72",
  sm: "w-64",
};

export type TipWidth = keyof typeof widthClassNames;

/*
 * The parts a tip's card is built from, so every tip reads the same: a head
 * on the frame (a picture or icon, the name, one quiet line, a chip or mark
 * at its end) and a white inside holding facts as rows, chips and figures.
 * A tip shows things, not sentences: a sentence is the last resort, and a
 * bare name needs no card at all (it is a tag: `IconTip`).
 */

/*
 * The card's frame, in the colour of what the tip is about: `tint` is a CSS
 * colour for a thing that has one (a type: `var(--type-fire)`), `tone` a
 * verdict. Without either it is the app's blue. A Pokémon inside it
 * opens no tip of its own (`TipScope`).
 */
export const TipCard = ({
  children,
  className,
  tint,
  tone,
  width = "md",
}: {
  children: ReactNode;
  className?: string;
  tint?: string | null;
  tone?: TipTone;
  width?: TipWidth;
}) => (
  <div
    data-slot="tip-card"
    data-tint={!tone && tint ? "" : undefined}
    data-tone={tone}
    style={!tone && tint ? ({ "--t": tint } as CSSProperties) : undefined}
    className={cn(
      "tip-frame grid max-w-[calc(100vw-2rem)] text-left",
      widthClassNames[width],
      className,
    )}
  >
    <TipScope>{children}</TipScope>
  </div>
);

/* A word or figure on a solid tone: a level, a multiplier, a verdict. */
export const TipChip = ({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: TipTone;
}) => (
  <span
    data-slot="tip-chip"
    className={cn(
      "copy-mark inline-flex h-6 shrink-0 items-center rounded-full px-2 whitespace-nowrap tabular-nums",
      toneChipClassNames[tone ?? "plain"],
    )}
  >
    {children}
  </span>
);

/*
 * The head, on the frame: what the tip is about. `leading` is its picture
 * or icon, `sub` one quiet line under the name, `trailing` a chip or mark.
 * Quiet words on the frame are `text-ink-tint`: ink-2 is too light on it.
 */
export const TipHead = ({
  leading,
  marks,
  name,
  sub,
  trailing,
}: {
  leading?: ReactNode;
  /* Marks under the words, on the frame too: a Pokémon's types. */
  marks?: ReactNode;
  name: ReactNode;
  sub?: ReactNode;
  trailing?: ReactNode;
}) => (
  <div
    data-slot="tip-head"
    className="flex items-center gap-2 px-2 pt-1.5 pb-2 last:pb-1.5"
  >
    {leading}
    <div className="grid min-w-0 flex-1">
      <b className="copy-strong leading-tight wrap-break-word">{name}</b>
      {sub ? (
        <span className="text-ink-tint copy-number leading-snug">{sub}</span>
      ) : null}
      {marks ? <div className="mt-1">{marks}</div> : null}
    </div>
    {trailing}
  </div>
);

/* The white inside: the facts, one part after another. */
export const TipBody = ({ children }: { children: ReactNode }) => (
  <div data-slot="tip-body" className="tip-panel grid gap-2 p-3">
    {children}
  </div>
);

/* A part's title inside a longer tip: plain bold words, not a small label. */
export const TipTitle = ({ children }: { children: ReactNode }) => (
  <p className="copy-label text-ink">{children}</p>
);

/* A sentence, where nothing shorter says it. */
export const TipText = ({ children }: { children: ReactNode }) => (
  <p className="copy-note text-ink">{children}</p>
);

/* The why, quieter: a caveat. */
export const TipNote = ({ children }: { children: ReactNode }) => (
  <p className="text-ink-2 copy-number">{children}</p>
);

/*
 * A tip's inside that can run long (a moment's note): it scrolls past a
 * fair height instead of running off the screen, and takes the focus when
 * it does, so a keyboard scrolls it too. It sets that on the page, so only a
 * Client Component draws it.
 */
export const TipScroll = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    ref={(node) => {
      if (node && node.scrollHeight > node.clientHeight) {
        node.tabIndex = 0;
      }
    }}
    data-slot="tip-scroll"
    className={cn(
      "focus-ring-inset grid max-h-72 gap-2 overflow-y-auto",
      className,
    )}
  >
    {children}
  </div>
);

/* A hairline between two parts of one tip. */
export const TipRule = () => (
  <div aria-hidden data-slot="tip-rule" className="bg-line h-px" />
);

/* A chip beside its fact on one line: "Earned" and a date. */
export const TipLine = ({ children }: { children: ReactNode }) => (
  <p className="copy-label text-ink flex flex-wrap items-center gap-2">
    {children}
  </p>
);

/* A few marks side by side: types, items. */
export const TipMarks = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-1.5">{children}</div>
);

/*
 * Rows of one list. A thin line between them says each is its own (the
 * other ways to evolve); `joined` leaves the lines out for things that all
 * hold at once (what one way needs), which a line would split.
 */
export const TipRows = ({
  children,
  joined = false,
}: {
  children: ReactNode;
  joined?: boolean;
}) => (
  <ul className={cn("grid", !joined && "divide-line divide-y")}>{children}</ul>
);

/*
 * A word between two rows of a list, saying how they go together: "and"
 * for things that all hold at once (what one way to evolve needs), "or"
 * before another way. Quiet, in the middle of the list, so the rows read
 * as one sentence.
 */
export const TipJoin = ({ children }: { children: ReactNode }) => (
  <li className="text-ink-2 copy-number py-0.5 text-center">{children}</li>
);

/*
 * One row: a picture or mark, a name, a quieter line under it for the
 * detail, and the figure as a chip on the right. `tone` with no chip and no
 * picture is a dot before the name (a list of things to check).
 */
export const TipRow = ({
  chip,
  detail,
  leading,
  name,
  tone,
}: {
  chip?: ReactNode;
  detail?: ReactNode;
  /* A small mark before the name: a type icon, a Pokémon, a cover. */
  leading?: ReactNode;
  name: ReactNode;
  /* `plain` is a quiet chip: a count that is no verdict. */
  tone?: TipTone | "plain";
}) => (
  <li className="flex items-center gap-2 py-1.5 first:pt-0 last:pb-0">
    {leading ??
      (!chip && tone && tone !== "plain" ? (
        <span
          aria-hidden
          className={cn(
            "size-2 shrink-0 rounded-full",
            toneDotClassNames[tone],
          )}
        />
      ) : null)}
    <span className="min-w-0 flex-1">
      <b className="copy-label text-ink block">{name}</b>
      {detail ? (
        <span className="text-ink-2 copy-number block">{detail}</span>
      ) : null}
    </span>
    {chip ? (
      <TipChip tone={tone === "plain" ? undefined : (tone ?? "warn")}>
        {chip}
      </TipChip>
    ) : null}
  </li>
);

/* A thing's figures side by side: a move's power, accuracy and PP. */
export const TipFigures = ({
  figures,
}: {
  figures: { label: string; value: ReactNode }[];
}) => (
  <dl
    className="grid gap-1.5"
    style={{ gridTemplateColumns: `repeat(${figures.length}, minmax(0, 1fr))` }}
  >
    {figures.map((figure) => (
      <div
        key={figure.label}
        className="bg-surface-2 grid justify-items-center rounded-sm px-2 py-1.5"
      >
        <dt className="text-ink-2 copy-number">{figure.label}</dt>
        <dd className="copy-strong tabular-nums">{figure.value}</dd>
      </div>
    ))}
  </dl>
);

/*
 * How a card is rated, closing its tip: a title, the rule in one quiet
 * line, then the grades as the steps of one scale (`GradePart`), weakest
 * first, each with its name and where it starts. The steps are lit up to
 * the grade this card got, all in that grade's colour, so the tip draws the
 * same scale the card does and no other grade's colour shows. The line
 * above it only parts it from what comes before, so it hides when the
 * rating is the first thing in the tip.
 */
export const TipRating = ({
  current,
  rule,
  scale,
  title = "How it's rated",
}: {
  /* The grade this card got, by its label. */
  current?: string;
  rule?: ReactNode;
  /* Weakest first. `chip` says where the grade starts ("9+", "all"). */
  scale: { chip: string; label: string; tone: TipTone }[];
  title?: string;
}) => {
  const litCount = getLitGradeCount(scale, current);
  const tone = scale[litCount - 1]?.tone ?? "ok";

  return (
    <div className="grid gap-2 first:*:data-[slot=tip-rule]:hidden">
      <TipRule />
      <TipTitle>{title}</TipTitle>
      {rule ? <TipNote>{rule}</TipNote> : null}
      {scale.length ? (
        <ul
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))`,
          }}
        >
          {scale.map((grade, index) => {
            const isCurrent = grade.label === current;

            return (
              <li
                key={grade.label}
                aria-current={isCurrent ? "true" : undefined}
                className="grid justify-items-center gap-1 text-center"
              >
                <GradePart tone={tone} lit={index < litCount} />
                <span
                  className={cn(
                    "copy-mark",
                    isCurrent ? "text-ink" : "text-ink-2",
                  )}
                >
                  {grade.label}
                </span>
                <span className="copy-number text-ink-2">{grade.chip}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

/*
 * A named thing explained: its name on the frame, what it does inside. For
 * a rule, an ability, a setting: a thing with figures or pictures builds its
 * own card from the parts above.
 */
export const TipNamed = ({
  children,
  leading,
  name,
  sub,
  tint,
  tone,
  trailing,
  width,
}: {
  children: ReactNode;
  /* A small mark before the name: a move's type. */
  leading?: ReactNode;
  name: ReactNode;
  sub?: ReactNode;
  tint?: string | null;
  tone?: TipTone;
  trailing?: ReactNode;
  width?: TipWidth;
}) => (
  <TipCard tint={tint} tone={tone} width={width}>
    <TipHead leading={leading} name={name} sub={sub} trailing={trailing} />
    <TipBody>
      {/* Words alone, however many pieces they come in, are one sentence. */}
      {Children.toArray(children).every(
        (child) => typeof child === "string" || typeof child === "number",
      ) ? (
        <TipText>{children}</TipText>
      ) : (
        children
      )}
    </TipBody>
  </TipCard>
);

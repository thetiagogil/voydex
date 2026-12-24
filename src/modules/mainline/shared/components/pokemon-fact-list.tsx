import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { NatureEffect } from "@/modules/reference/features/pokemon/components/nature-effect";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import {
  ExplanatoryTip,
  TipWords,
} from "@/shared/components/tips/explanatory-tip";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

export type PokemonFact = {
  /* What the value does, on one line under it and whole in its tip. */
  detail: string | null;
  /* Nothing recorded: the value is a quiet placeholder. */
  empty?: true;
  /* What it does, only in the tip its name opens (a held item's effect). */
  info?: string | null;
  /* An item's picture goes before the value: a held item or a Poké Ball. */
  item?: { kind: "ball" | "held"; slug: string | null };
  label: string;
  /* A nature's stats, drawn under it as arrows. */
  nature?: { decreased: string | null; increased: string | null };
  value: string;
};

/*
 * A fact's value: its item's picture, then its words, which open what an
 * ability or a held item does. `oneLine` cuts long words, for a short row.
 */
export const PokemonFactValue = ({
  fact,
  oneLine = false,
}: {
  fact: PokemonFact;
  oneLine?: boolean;
}) => {
  const icon = fact.item ? (
    <ItemIcon
      kind={fact.item.kind}
      name={fact.value}
      src={getItemImageUrl(fact.item.slug)}
    />
  ) : null;
  const explains = fact.detail ?? fact.info;

  return (
    <>
      {icon}
      <span className={cn("min-w-0", oneLine && "truncate leading-6")}>
        {explains ? (
          <ExplanatoryTip
            content={
              <TipNamed
                leading={icon ?? undefined}
                name={fact.value}
                sub={fact.label}
              >
                {explains}
              </TipNamed>
            }
            /* 24px to press: in a row on a card, more stands right beside it. */
            trigger={oneLine ? <TipWords className="py-1" /> : undefined}
            nativeButton={oneLine ? false : undefined}
          >
            {fact.value}
          </ExplanatoryTip>
        ) : (
          fact.value
        )}
      </span>
    </>
  );
};

/*
 * What is recorded about one Pokémon, each fact a small label over its
 * value: nature, ability, held item, Poké Ball, Tera Type. A value with
 * more to say opens it in a tip.
 */
export const PokemonFactList = ({
  className,
  facts,
}: {
  /* Margins only. */
  className?: string;
  facts: readonly PokemonFact[];
}) => (
  <dl className={cn("grid gap-4 sm:grid-cols-2", className)}>
    {facts.map((fact) => (
      <div key={fact.label} className="min-w-0">
        <dt className="text-ink-2 copy-label flex h-5 items-center gap-1.5">
          {fact.label}
        </dt>
        <dd
          className={cn(
            "text-15 mt-0.5 flex min-h-6 items-center gap-2 wrap-break-word",
            fact.empty ? "text-ink-3 font-semibold" : "font-extrabold",
          )}
        >
          <PokemonFactValue fact={fact} />
        </dd>
        {fact.nature ? (
          <dd className="mt-0.5">
            <NatureEffect
              increased={fact.nature.increased}
              decreased={fact.nature.decreased}
              size="label"
            />
          </dd>
        ) : null}
        {/* One line, so a long effect never moves the rows below; the name opens it all. */}
        {fact.detail ? (
          <dd className="text-ink-2 copy-meta h-5 truncate leading-5">
            {fact.detail}
          </dd>
        ) : null}
      </div>
    ))}
  </dl>
);

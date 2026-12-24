"use client";

import { useId, type ReactNode } from "react";

import {
  PokemonFactValue,
  type PokemonFact,
} from "@/modules/mainline/shared/components/pokemon-fact-list";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import {
  MoveRows,
  type MoveRowMove,
} from "@/modules/reference/features/moves/components/move-rows";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { NatureEffect } from "@/modules/reference/features/pokemon/components/nature-effect";
import { PokemonWideCard } from "@/modules/reference/features/pokemon/components/pokemon-wide-card";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

/*
 * A team's Pokémon on one wide card for a quick look at the whole team: its
 * nature, ability and held item and its moves, with its ball after its name.
 * A nickname stands alone, with no species beside it: its picture says what
 * it is. The card opens the Pokémon's sheet, which has the rest.
 */
export const CompactPokemonCard = ({
  ball,
  ballNote,
  detail,
  gender,
  identity,
  imageUrl,
  level,
  marks,
  moves,
  name,
  nickname,
  onOpen,
  rows,
  selected,
  shiny,
  target,
  types,
}: {
  /* Its ball and rows, as `getCompactPokemonFacts` splits its facts. */
  ball: PokemonFact | null;
  /* Said with the ball: where it was met, or that this isn't recorded. */
  ballNote?: { missing: string; value: string | null };
  /* Where it stands, such as "Active slot 1", read and not seen. */
  detail: string;
  gender: "female" | "genderless" | "male" | null;
  /* What its name doesn't say: a nickname's species, or its form's name. */
  identity: string | null;
  imageUrl: string | null;
  level: number | null;
  marks?: ReactNode;
  moves: MoveRowMove[];
  /* The name the card shows: its nickname, or the species without one. */
  name: string;
  nickname: string | null;
  onOpen: () => void;
  rows: readonly PokemonFact[];
  selected?: boolean;
  shiny: boolean;
  target?: boolean;
  types: { name: string; slug: string }[];
}) => {
  const movesId = useId();
  const ballIcon = ball ? (
    <ItemIcon
      kind="ball"
      name={ball.value}
      src={getItemImageUrl(ball.item?.slug)}
    />
  ) : null;

  return (
    <PokemonWideCard
      imageUrl={imageUrl}
      name={name}
      onOpen={onOpen}
      openLabel={[
        `${name}${level ? ` Lv. ${level}` : ""}`,
        /* The picture's words, for a nickname. */
        nickname ? identity : null,
        shiny ? "Shiny" : null,
        detail,
      ]
        .filter((part) => part !== null)
        .join(", ")}
      selected={selected}
      shiny={shiny}
      target={target}
      types={types}
      line={
        <FactRow
          as="p"
          className="gap-x-2"
          wrap={false}
          facts={[
            level ? `Lv. ${level}` : null,
            gender ? <GenderIcon gender={gender} labelled /> : null,
            nickname ? null : identity,
          ]}
        />
      }
      ball={
        ball ? (
          <ExplanatoryTip
            triggerVariant="mark"
            triggerLabel={[ball.value, ballNote?.value]
              .filter(Boolean)
              .join(", ")}
            content={
              <TipNamed name={ball.value}>
                {ballNote ? (ballNote.value ?? ballNote.missing) : null}
              </TipNamed>
            }
          >
            {ballIcon}
          </ExplanatoryTip>
        ) : null
      }
      marks={marks}
      facts={
        rows.length ? (
          <dl className="mt-2.5 grid gap-1">
            {rows.map((fact) => (
              <div
                key={fact.label}
                className="grid h-6 grid-cols-[4.25rem_minmax(0,1fr)] items-center gap-2"
              >
                <dt className="text-ink-tint copy-meta">{fact.label}</dt>
                <dd
                  className={cn(
                    "copy-label flex min-w-0 items-center gap-1.5",
                    fact.empty && "text-ink-tint",
                    /* Words that open a tip stand over the card's button. */
                    (fact.detail || fact.info) && "relative z-20",
                  )}
                >
                  <PokemonFactValue fact={fact} oneLine />
                  {fact.nature ? (
                    <NatureEffect
                      increased={fact.nature.increased}
                      decreased={fact.nature.decreased}
                    />
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        ) : null
      }
      moves={
        moves.length ? (
          <div className="relative z-20">
            <p id={movesId} className="sr-only">
              Moves of {name}
            </p>
            <MoveRows labelledBy={movesId} moves={moves} size="sm" />
          </div>
        ) : (
          <p className="text-ink-tint copy-note">No moves recorded</p>
        )
      }
    />
  );
};

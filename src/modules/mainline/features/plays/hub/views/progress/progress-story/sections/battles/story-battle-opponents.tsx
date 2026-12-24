import { useRef } from "react";

import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import {
  PokemonTypeBadge,
  PokemonTypeIcon,
} from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { useScrollFade } from "@/shared/hooks/use-scroll-fade";
import { cn } from "@/shared/utils/cn";

import {
  countOpponentsWithMoves,
  getPowerUpSentence,
  type StoryOpponentPokemon,
} from "../../data/story-battle-reading";
import type {
  StoryMatchupAlly,
  StoryMatchupParty,
} from "../../data/story-matchups-model";

/*
 * Marks on a card's level line for how one of their Pokémon powers up: its
 * Tera Type as a Tera jewel (the type's icon on a diamond in its colour, so
 * it never reads as one of its own round type dots), and the item it holds
 * as its sprite, a Z-Crystal's bigger. The sentence under the team says the
 * same in words.
 */
/*
 * The item one of theirs holds, as its sprite: it opens what the item does,
 * as the Team page's held item does, or its bare name where Voydex has no
 * words for it.
 */
const HeldItemMark = ({
  className,
  item,
}: {
  className: string;
  item: NonNullable<StoryOpponentPokemon["heldItem"]>;
}) => {
  const icon = (
    <ItemIcon
      kind="held"
      name={item.name}
      src={getItemImageUrl(item.slug)}
      className={className}
    />
  );
  const trigger = (
    <button
      type="button"
      aria-label={`Holds ${item.name}`}
      className="focus-ring inline-flex cursor-help rounded-xs"
    />
  );

  return item.effect ? (
    <ExplanatoryTip
      trigger={trigger}
      content={
        <TipNamed
          leading={
            <ItemIcon
              kind="held"
              name={item.name}
              src={getItemImageUrl(item.slug)}
            />
          }
          name={item.name}
          sub="Held item"
        >
          {item.effect}
        </TipNamed>
      }
    >
      {icon}
    </ExplanatoryTip>
  ) : (
    <IconTip
      label={item.name}
      trigger={
        <button
          type="button"
          aria-label={`Holds ${item.name}`}
          className="focus-ring inline-flex cursor-help rounded-xs"
        >
          {icon}
        </button>
      }
    />
  );
};

const OpponentMarks = ({ pokemon }: { pokemon: StoryOpponentPokemon }) => {
  const teraSlug =
    pokemon.teraType && isPokemonTypeSlug(pokemon.teraType.slug)
      ? pokemon.teraType.slug
      : null;

  return (
    <>
      {teraSlug && pokemon.mechanic ? (
        <span
          role="img"
          aria-label={pokemon.mechanic.label}
          style={getPokemonTypeCssVariables(teraSlug)}
          className="relative grid size-5 place-items-center"
        >
          <span
            aria-hidden
            className="absolute size-3.5 rotate-45 rounded-[3px] bg-(--t)"
          />
          <PokemonTypeIcon
            type={teraSlug}
            className="relative size-2.5 text-white"
          />
        </span>
      ) : null}
      {pokemon.heldItem ? (
        <HeldItemMark
          item={pokemon.heldItem}
          /* A Z-Crystal's art is thin, so it needs the bigger box to read. */
          className={
            pokemon.mechanic?.kind === "z-move" ? "-my-1" : "my-0 size-5"
          }
        />
      ) : null}
    </>
  );
};

/*
 * The back of one of their cards: what it knows, each move on its type's
 * icon, at the card's own size so flipping never moves the row. A move its
 * Z-Crystal turns into a Z-Move carries the crystal's sprite.
 */
const OpponentMoves = ({ pokemon }: { pokemon: StoryOpponentPokemon }) => (
  <div className="plain-card flex h-full min-w-0 flex-col gap-1 rounded-lg px-2 pt-2 pb-2 text-left">
    {/* Its level stays on the front; the back names whose moves these are. */}
    <p className="text-ink-3 copy-mark truncate px-1">{pokemon.cardName}</p>
    {pokemon.moves.length ? (
      <ul className="grid gap-0.5">
        {pokemon.moves.map((move) => {
          const typeSlug =
            move.type && isPokemonTypeSlug(move.type.slug)
              ? move.type.slug
              : null;

          return (
            <li
              key={move.slug}
              style={getPokemonTypeCssVariables(typeSlug)}
              className="copy-mark flex min-w-0 items-center gap-1.5 rounded-sm bg-[color-mix(in_oklab,var(--t)_12%,var(--surface))] px-1.5 py-0.5 leading-tight"
            >
              {typeSlug ? (
                /* On phones the tint carries the type; the icon's name stays for screen readers. */
                <PokemonTypeBadge
                  type={typeSlug}
                  label={move.type?.name}
                  display="icon"
                  size="sm"
                  className="max-sm:sr-only"
                />
              ) : null}
              <span className="min-w-0 wrap-break-word">{move.name}</span>
              {move.zMoveName && pokemon.heldItem ? (
                <IconTip
                  label={move.zMoveName}
                  trigger={
                    <span
                      role="img"
                      aria-label={`Becomes ${move.zMoveName} with ${pokemon.heldItem.name}`}
                      className="-my-1 ml-auto inline-flex shrink-0"
                    >
                      <ItemIcon
                        kind="held"
                        name={pokemon.heldItem.name}
                        src={getItemImageUrl(pokemon.heldItem.slug)}
                        className="my-0 size-6"
                      />
                    </span>
                  }
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="text-ink-3 copy-meta px-1">
        Its moves aren&apos;t in Voydex.
      </p>
    )}
  </div>
);

/*
 * Their team (v3 `.opp`), or an ally's beside you: the app's Pokémon card
 * with less on it. With `showMoves` each card flips over to what it knows;
 * the face away from you is hidden from screen readers and the keyboard, and
 * the card keeps its place, lifting with both faces.
 */
export const BattleTeam = ({
  party,
  showMoves,
}: {
  party: StoryMatchupParty;
  showMoves: boolean;
}) => {
  const rowRef = useRef<HTMLUListElement>(null);
  const powerUps = party.pokemon.flatMap(
    (pokemon) => getPowerUpSentence(pokemon) ?? [],
  );
  /* Without any of their moves there is no back to turn to. */
  const hasBacks = countOpponentsWithMoves(party.pokemon) > 0;

  useScrollFade(rowRef);

  return (
    <>
      {party.note ? <p className="text-ink-2 copy-meta">{party.note}</p> : null}
      {/*
       * Three across; on a phone one row you swipe, edge to edge in the
       * sheet, a little of the next
       * card showing and the cut end fading so the row says it goes on. The
       * swipe clips what leaves the row, so room above keeps a lifted card whole.
       */}
      <ul
        ref={rowRef}
        className="max-md:no-scrollbar max-md:scroll-fade grid grid-cols-3 gap-2 max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:overflow-x-auto max-md:px-5 max-md:pt-1 max-md:pb-1"
      >
        {party.pokemon.map((pokemon) => (
          <li
            key={pokemon.key}
            className="min-w-0 transition-transform duration-150 perspective-[60rem] motion-safe:hover:-translate-y-0.75 max-md:w-[30%] max-md:shrink-0 max-md:snap-start"
          >
            <div
              className={cn(
                "grid h-full grid-cols-1 transition-transform duration-500 ease-out transform-3d",
                showMoves && "transform-[rotateY(180deg)]",
              )}
            >
              <div
                aria-hidden={showMoves || undefined}
                inert={showMoves}
                /* An explicit turn keeps the front in the 3D scene, so its back hides. */
                className="min-w-0 transform-[rotateY(0deg)] [grid-area:1/1] backface-hidden"
              >
                {/* The species' name; a form's own shows on hover, as in the Planner. */}
                <PokemonTip
                  pokemon={
                    pokemon.name === pokemon.cardName
                      ? null
                      : {
                          detail: `Lv. ${pokemon.level}`,
                          imageUrl: pokemon.imageUrl,
                          name: pokemon.name,
                          typeSlugs: pokemon.types.map((type) => type.slug),
                        }
                  }
                  trigger={
                    <div className="h-full min-w-0 rounded-lg">
                      <PokemonCard
                        size="sm"
                        imageAlt=""
                        imageUrl={pokemon.imageUrl}
                        name={pokemon.cardName}
                        nameReadAs={pokemon.name}
                        number={`Lv. ${pokemon.level}`}
                        types={pokemon.types}
                        marks={
                          pokemon.teraType || pokemon.heldItem ? (
                            <OpponentMarks pokemon={pokemon} />
                          ) : null
                        }
                        /* The card's place lifts instead, carrying both faces. */
                        className="motion-safe:hover:translate-y-0"
                      />
                    </div>
                  }
                />
              </div>
              {hasBacks ? (
                <div
                  aria-hidden={!showMoves || undefined}
                  inert={!showMoves}
                  className="min-w-0 transform-[rotateY(180deg)] [grid-area:1/1] backface-hidden"
                >
                  <OpponentMoves pokemon={pokemon} />
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {powerUps.length ? (
        <p className="text-ink-2 copy-meta">{powerUps.join(" ")}</p>
      ) : null}
    </>
  );
};

/* "Carmine", "Korrina and Taunie / Urbain". */
const joinWords = (words: string[]) =>
  words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`
    : (words[0] ?? "");

/*
 * Who fights beside you in the battle and with what: each ally's team, as
 * theirs is shown, and a line on how the verdict counts them.
 */
export const BesideYou = ({
  allies,
  isWon,
}: {
  allies: StoryMatchupAlly[];
  isWon: boolean;
}) => {
  const whose = joinWords(allies.map((ally) => `${ally.name}'s`));

  return (
    <SheetSection
      className="mt-9 gap-3"
      title="Beside you"
      aside={joinWords(allies.map((ally) => ally.name))}
    >
      <p className="text-ink-2 copy-note">
        {isWon
          ? `${whose} Pokémon fought beside yours.`
          : `${whose} Pokémon fight beside yours, and the verdict counts them with your team.`}
      </p>
      {allies.map((ally) => (
        <div key={ally.name} className="grid min-w-0 gap-2">
          {allies.length > 1 ? (
            <p className="text-ink-3 copy-label">{ally.name}</p>
          ) : null}
          <BattleTeam party={ally} showMoves={false} />
        </div>
      ))}
    </SheetSection>
  );
};

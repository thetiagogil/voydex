import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/app-icon";

import type {
  StoryHandover,
  StoryPlacePokemon,
  StoryPlacePokemonGroup,
  StoryPlacePokemonWays,
} from "../../data/story-place-pokemon";
import { FactRow } from "@/shared/components/fact-row";

const imageOf = (pokemon: { name: string; slug: string }) =>
  getPokemonFormImageUrl({ name: pokemon.name, slug: pokemon.slug }, "sm");

/* "A boy in the trade house" reads on after a verb as "a boy in the trade house". */
const afterVerb = (giver: string) =>
  /^(A|An|The) /.test(giver)
    ? giver.charAt(0).toLowerCase() + giver.slice(1)
    : giver;

/*
 * Who hands a Pokémon over, in a line: "Trade your Abra with Kyle", "Sold
 * by the Magikarp salesman", "From Professor Oak". Null when nobody does
 * (a Poké Ball on a table says how in its condition).
 */
export const getStoryHandoverSource = (
  waySlug: string,
  handover: StoryHandover,
): string | null => {
  const { giver, tradeFor } = handover;

  if (waySlug === "trade") {
    const ask = tradeFor ? `Trade your ${tradeFor.name}` : "Trade";

    return giver ? `${ask} with ${afterVerb(giver)}` : tradeFor ? ask : null;
  }

  if (!giver) return null;

  if (waySlug === "fossil") return `Revived by ${afterVerb(giver)}`;
  if (waySlug === "bought") return `Sold by ${afterVerb(giver)}`;

  return `From ${afterVerb(giver)}`;
};

/* Its levels, nickname, held item and price, in one quiet line. */
const getStoryPokemonFacts = (pokemon: StoryPlacePokemon) =>
  [
    pokemon.levels,
    pokemon.handover?.nickname ? `“${pokemon.handover.nickname}”` : null,
    pokemon.handover?.heldItem ? `Holds ${pokemon.handover.heldItem}` : null,
    pokemon.handover?.price,
  ].filter((fact) => Boolean(fact));

/*
 * Each way's Pokémon as one line apiece: name and levels, and for one
 * handed over (#322), who gives it and when, a trade's ask beside it.
 */
export const StoryPokemonRows = ({
  groups,
}: {
  groups: StoryPlacePokemonGroup[];
}) => (
  <div className="grid gap-4">
    {groups.map((group) => (
      <section key={group.way} aria-label={group.way} className="grid gap-2">
        <h4 className="text-ink-2 copy-label">{group.way}</h4>
        <ul className="grid gap-2">
          {group.pokemon.map((pokemon) => {
            const facts = getStoryPokemonFacts(pokemon);
            const source = pokemon.handover
              ? getStoryHandoverSource(group.waySlug, pokemon.handover)
              : null;
            const tradeFor = pokemon.handover?.tradeFor ?? null;

            return (
              <li
                key={pokemon.formId}
                className="tile flex min-h-14 items-center gap-3"
              >
                {tradeFor ? (
                  <span className="text-ink-3 flex shrink-0 items-center gap-1">
                    <PokemonAvatar
                      className="size-8"
                      decorative
                      imageUrl={imageOf(tradeFor)}
                      name={tradeFor.name}
                      typeSlugs={tradeFor.typeSlugs}
                    />
                    <AppIcon icon={appIcons.product.trade} size="sm" />
                  </span>
                ) : null}
                <PokemonAvatar
                  className="size-10 shrink-0"
                  decorative
                  imageUrl={imageOf(pokemon)}
                  name={pokemon.name}
                  typeSlugs={pokemon.typeSlugs}
                />
                <span className="grid min-w-0">
                  <b className="text-ink copy-strong truncate">
                    {pokemon.name}
                  </b>
                  <FactRow className="text-ink-3 copy-meta" facts={facts} />
                  {source ? (
                    <span className="text-ink-2 copy-meta">{source}</span>
                  ) : null}
                  {pokemon.handover?.condition ? (
                    <span className="text-ink-3 copy-meta">
                      {pokemon.handover.condition}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    ))}
  </div>
);

/* Where a place has it and at what levels, a row each in its tip. */
const toTipRows = (pokemon: StoryPlacePokemonWays) =>
  pokemon.ways.map((way) => ({ chip: way.levels, name: way.way }));

/*
 * A place's Pokémon as one row of small round pictures, each once, to read
 * at a glance. Each opens its tip with every way you meet it there and at
 * what levels.
 */
export const StoryPokemonFaces = ({
  pokemon,
}: {
  pokemon: StoryPlacePokemonWays[];
}) => (
  <ul className="flex flex-wrap gap-2">
    {pokemon.map((entry) => (
      <li key={entry.formId}>
        <PokemonAvatar
          className="size-11"
          imageUrl={imageOf(entry)}
          name={entry.name}
          tipRows={toTipRows(entry)}
          typeSlugs={entry.typeSlugs}
        />
      </li>
    ))}
  </ul>
);

/*
 * A place's Pokémon in full, one line each: its picture, name and types,
 * then each way you meet it with its levels at the end.
 */
export const StoryPokemonList = ({
  pokemon,
}: {
  pokemon: StoryPlacePokemonWays[];
}) => (
  <ul className="divide-line grid divide-y">
    {pokemon.map((entry) => (
      <li
        key={entry.formId}
        className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
      >
        <PokemonAvatar
          className="size-12 shrink-0"
          decorative
          imageUrl={imageOf(entry)}
          name={entry.name}
          noTip="shown"
          typeSlugs={entry.typeSlugs}
        />
        <div className="grid min-w-0 flex-1 gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-ink copy-strong">{entry.name}</b>
            <span className="flex flex-wrap items-center gap-1">
              {entry.typeSlugs.filter(isPokemonTypeSlug).map((slug) => (
                <PokemonTypeBadge
                  key={slug}
                  type={slug}
                  display="icon-label"
                  size="sm"
                />
              ))}
            </span>
          </div>
          <dl className="grid gap-0.5">
            {entry.ways.map((way) => (
              <div
                key={way.way}
                className="copy-meta flex justify-between gap-3"
              >
                <dt className="text-ink-2">{way.way}</dt>
                <dd className="text-ink-3 tabular-nums">{way.levels}</dd>
              </div>
            ))}
          </dl>
        </div>
      </li>
    ))}
  </ul>
);

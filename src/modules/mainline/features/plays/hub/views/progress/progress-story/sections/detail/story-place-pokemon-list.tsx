import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

import type {
  StoryHandover,
  StoryPlacePokemon,
  StoryPlacePokemonGroup,
  StoryPlacePokemonWays,
} from "../../data/story-place-pokemon";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { PictureChoice } from "@/shared/components/choices/picture-choice";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";

/*
 * On Story's map a place's Pokémon are picks (#109): the picked one's
 * places light up on the map, and picking it again puts them out.
 */
export type StoryPokemonFind = {
  formId: number | null;
  onPick: (pokemon: { formId: number; name: string }) => void;
};

/* One Pokémon to pick, its places lit on the map while it is pressed. */
const StoryPokemonPick = ({
  find,
  pokemon,
  tipRows,
}: {
  find: StoryPokemonFind;
  pokemon: Pick<StoryPlacePokemon, "formId" | "name" | "slug" | "typeSlugs">;
  tipRows?: { chip: string | null; name: string }[];
}) => (
  <PokemonTip
    pokemon={{
      imageUrl: imageOf(pokemon),
      name: pokemon.name,
      rows: tipRows,
      typeSlugs: pokemon.typeSlugs,
    }}
    trigger={
      <PictureChoice
        label={`Where to find ${pokemon.name}`}
        picked={find.formId === pokemon.formId}
        tint
        onClick={() => find.onPick(pokemon)}
        style={getPokemonTypeCssVariables(
          pokemon.typeSlugs.find(isPokemonTypeSlug) ?? null,
        )}
      >
        <FallbackImage
          data-no-pokemon-tip="covered"
          src={imageOf(pokemon)}
          name={pokemon.name}
          className="size-full object-contain"
        />
      </PictureChoice>
    }
  />
);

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

/* A way's icon; a place's pin for a way without one of its own. */
const getWayIcon = (waySlug: string) =>
  (appIcons.ways as Record<string, AppIconComponent>)[waySlug] ??
  appIcons.product.location;

/* Its levels, nickname, held item and price, in one quiet line. */
const getStoryPokemonFacts = (pokemon: StoryPlacePokemon) =>
  [
    pokemon.levels,
    pokemon.handover?.nickname ? `“${pokemon.handover.nickname}”` : null,
    pokemon.handover?.heldItem ? `Holds ${pokemon.handover.heldItem}` : null,
    pokemon.handover?.price,
  ].filter((fact) => Boolean(fact));

/* Pokémon of one way that share who hands them over and when. */
type StoryPokemonSet = {
  /* "From Cynthia. After you beat Jupiter"; null in the wild. */
  caption: string | null;
  pokemon: StoryPlacePokemon[];
};

/*
 * A way's Pokémon in sets that share one line of words (#538): who hands
 * them over and when, said once for the three starters Birch offers
 * together. A way met in the wild is one set without words.
 */
export const getStoryPokemonSets = (
  group: StoryPlacePokemonGroup,
): StoryPokemonSet[] => {
  const sets = new Map<string, StoryPokemonSet>();

  for (const pokemon of group.pokemon) {
    const source = pokemon.handover
      ? getStoryHandoverSource(group.waySlug, pokemon.handover)
      : null;
    const condition = pokemon.handover?.condition ?? null;
    const caption =
      source && condition ? `${source}. ${condition}` : (source ?? condition);
    const key = caption ?? "";
    const set =
      sets.get(key) ?? sets.set(key, { caption, pokemon: [] }).get(key)!;

    set.pokemon.push(pokemon);
  }

  return [...sets.values()];
};

/*
 * One Pokémon at a place, the one look for every way: its name, its
 * types as icons and facts on three lines beside a bigger picture, so a
 * place's types read at a glance and two still fit side by side on a phone.
 */
const StoryPokemonLine = ({
  find,
  pokemon,
}: {
  find?: StoryPokemonFind;
  pokemon: StoryPlacePokemon;
}) => (
  <li className="flex min-w-0 items-center gap-3">
    {find ? (
      <span className="shrink-0">
        <StoryPokemonPick find={find} pokemon={pokemon} />
      </span>
    ) : (
      <PokemonAvatar
        className="size-14 shrink-0"
        decorative
        imageUrl={imageOf(pokemon)}
        name={pokemon.name}
        typeSlugs={pokemon.typeSlugs}
      />
    )}
    <span className="grid min-w-0 gap-0.5">
      <b className="text-ink copy-strong truncate">{pokemon.name}</b>
      <span className="flex gap-1">
        {pokemon.typeSlugs.filter(isPokemonTypeSlug).map((slug) => (
          <PokemonTypeBadge key={slug} type={slug} display="icon" size="sm" />
        ))}
      </span>
      <FactRow
        className="text-ink-3 copy-meta"
        facts={getStoryPokemonFacts(pokemon)}
      />
    </span>
  </li>
);

/*
 * A place's Pokémon in full (#538), a part per way in the ways' order: its
 * icon and name, then its Pokémon two across, one look for all. A Pokémon
 * met several ways is in each. A gift or a trade sits under one line
 * saying who and when, said once for the ones that share it.
 */
export const StoryPokemonByWay = ({
  find,
  groups,
}: {
  find?: StoryPokemonFind;
  groups: StoryPlacePokemonGroup[];
}) => (
  <div className="grid gap-6">
    {groups.map((group) => (
      <section key={group.way} aria-label={group.way} className="grid gap-3">
        <h4 className="text-ink copy-label flex items-center gap-2">
          <AppIcon
            className="text-ink-2"
            icon={getWayIcon(group.waySlug)}
            size="sm"
          />
          {group.way}
        </h4>
        {getStoryPokemonSets(group).map((set) => (
          <div key={set.caption ?? ""} className="grid gap-2">
            {set.caption ? (
              <p className="text-ink-2 copy-meta">{set.caption}</p>
            ) : null}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {set.pokemon.map((pokemon) => (
                <StoryPokemonLine
                  key={pokemon.formId}
                  find={find}
                  pokemon={pokemon}
                />
              ))}
            </ul>
          </div>
        ))}
      </section>
    ))}
  </div>
);

/* Where a place has it and at what levels, a row each in its tip. */
const toTipRows = (pokemon: StoryPlacePokemonWays) =>
  pokemon.ways.map((way) => ({ chip: way.levels, name: way.way }));

/*
 * A place's Pokémon as one line of small round pictures, each once, every
 * way together (gifts, trades and Eggs too), to read at a glance in little
 * room (#538). Each opens its tip with every way you meet it there and at
 * what levels.
 */
export const StoryPokemonFaces = ({
  find,
  pokemon,
}: {
  find?: StoryPokemonFind;
  pokemon: StoryPlacePokemonWays[];
}) => (
  <ul className="flex flex-wrap gap-2">
    {pokemon.map((entry) => (
      <li key={entry.formId}>
        {find ? (
          <StoryPokemonPick
            find={find}
            pokemon={entry}
            tipRows={toTipRows(entry)}
          />
        ) : (
          <PokemonAvatar
            className="size-11"
            imageUrl={imageOf(entry)}
            name={entry.name}
            tipRows={toTipRows(entry)}
            typeSlugs={entry.typeSlugs}
          />
        )}
      </li>
    ))}
  </ul>
);

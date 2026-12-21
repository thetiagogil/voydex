import type { PokemonDetailHeroSentencePart } from "@/modules/mainline/features/codex/pokemon/detail/sections/hero/pokemon-detail-hero-model";
import type { PokemonDetailPokedexEntryText } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-pokedex-text";
import { cn } from "@/shared/utils/cn";

type PokemonDetailHeroWordsProps = {
  /* What the open game's Pokédex says, one entry per version that has its own words. */
  entries: PokemonDetailPokedexEntryText[];
  /* No room over the first line, where the words open under a row's title. */
  flush?: boolean;
  sentence: PokemonDetailHeroSentencePart[];
};

/* A sentence's pieces, the figures in bold. */
const HeroParts = ({ parts }: { parts: PokemonDetailHeroSentencePart[] }) => {
  return parts.map((part, index) =>
    part.emphasis ? (
      <b key={index} className="text-ink font-extrabold">
        {part.text}
      </b>
    ) : (
      <span key={index}>{part.text}</span>
    ),
  );
};

/*
 * The words about a Pokémon: what the open game's Pokédex says (each
 * version's words when they differ), then the one sentence the page reads
 * for you. Under the hero's actions from 768px; on a phone they open from
 * the entry's Pokédex entry row.
 */
export const PokemonDetailHeroWords = ({
  entries,
  flush = false,
  sentence,
}: PokemonDetailHeroWordsProps) => (
  <>
    {/* The Pokédex's own words, in this game: one paragraph per text, named by version when two differ. */}
    {entries.length ? (
      <div className={cn("flex flex-col gap-2", !flush && "mt-5 max-md:mt-4")}>
        {entries.map((entry) => (
          <p
            key={entry.text}
            /* A phone reads them a size down, as running text. */
            className="text-17 text-ink-2 max-md:text-15 leading-relaxed"
          >
            {entries.length > 1 ? (
              <>
                <b className="text-ink font-extrabold">
                  {entry.gameNames.join(" and ")}
                </b>{" "}
              </>
            ) : null}
            {entry.text}
          </p>
        ))}
      </div>
    ) : null}

    {sentence.length ? (
      <p
        className={cn(
          "text-17 text-ink-2 max-md:text-15 leading-relaxed",
          (!flush || entries.length > 0) && "mt-4 max-md:mt-3",
        )}
      >
        <HeroParts parts={sentence} />
      </p>
    ) : null}
  </>
);

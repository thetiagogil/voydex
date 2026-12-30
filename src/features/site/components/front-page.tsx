import type { PublicArt, PublicGame, PublicPlayArt } from "@/config/public-art";
import { ExamplePlay } from "@/features/site/components/example-play";
import { FrontPlays } from "@/features/site/components/front-plays";
import { HowItWorksSection } from "@/features/site/components/how-it-works-section";
import { InstallSection } from "@/features/site/components/install-section";
import { PokemonRender } from "@/features/site/components/pokemon-render";
import {
  StartAction,
  StartNote,
} from "@/features/site/components/start-action";
import { frontShelfGames } from "@/features/site/data/front-shelf";
import { examplePlays, frontTurns } from "@/features/site/data/example-plays";
import { PageBand } from "@/shared/components/page/page-band";
import { Badge } from "@/shared/components/ui/badge";

type FrontPageProps = {
  art: PublicArt;
  playArt: PublicPlayArt;
};

/* What Voydex covers, as three small labels under the way in. */
const frontFacts = ["38 games", "1,025 Pokémon", "Works offline"];

/*
 * The shelf's covers that are in view as the page opens, with a few to spare:
 * they load at once, so they are drawn with the page. The shelf is as wide
 * as the page and grows with it, so no window shows more. The rest load as
 * the shelf scrolls to them.
 */
const SHELF_COVERS_IN_VIEW = 20;

/* A picture of nothing, for a cover no one can see. */
const blankPicture =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/*
 * A game's cover on the shelf. A phone hides the shelf, so there the covers
 * that load at once load a blank picture instead of art no one sees.
 */
const ShelfCover = ({
  art,
  game,
  index,
}: {
  art: PublicArt;
  game: PublicGame;
  index: number;
}) => {
  const className = "h-18 lg:h-21";

  return index < SHELF_COVERS_IN_VIEW ? (
    <picture className="contents">
      <source media="(width < 40rem)" srcSet={blankPicture} />
      {art.gameCover({ className, eager: true, game })}
    </picture>
  ) : (
    art.gameCover({ className, game })
  );
};

/*
 * The front page's band, as tall as the screen: the same band every page of
 * the app opens on. It holds only what a first visit needs: what Voydex is,
 * one line, the one way in and three facts, beside an example Play with its
 * partner standing on it, over the shelf of every game. The rest of the
 * page waits below, a scroll or a link in the bar away.
 */
const FrontBand = ({ art, playArt }: FrontPageProps) => (
  <PageBand className="grid min-h-[calc(100svh-var(--bar-h)-var(--band-step))] content-center items-center gap-x-14 gap-y-20 pt-6 pb-16 sm:pt-10 sm:pb-40 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-y-0 lg:pt-6 lg:pb-2">
    <div className="flex flex-col items-start">
      <h1 id="front-title" className="title-display front-fit max-w-[12em]">
        A Pokédex for your playthroughs.
      </h1>
      <div className="front-grow flex w-full flex-col items-start">
        <p className="text-ink-2 copy-body sm:text-18 mt-4 mb-6 max-w-[27em] leading-relaxed sm:mt-5 sm:mb-7.5">
          Every run becomes an entry: its team, its badges, its Pokédex and
          exactly where you left off.
        </p>
        <StartAction />
        <p className="text-ink-2 copy-note mt-3.5 max-sm:w-full max-sm:text-center">
          <StartNote />
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 max-sm:w-full max-sm:justify-center">
          {frontFacts.map((fact) => (
            <li key={fact}>
              <Badge size="md">{fact}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <FrontPlays
      turns={frontTurns}
      covers={frontShelfGames.map((game, index) => ({
        cover: <ShelfCover art={art} game={game} index={index} />,
        name: game.name,
        slug: game.slug,
      }))}
      plays={examplePlays.map((example) => ({
        card: <ExamplePlay art={art} example={example} playArt={playArt} />,
        partner: (
          <PokemonRender
            art={art}
            pokemon={example.team[0]}
            loading="eager"
            className="size-(--partner-size) object-contain"
          />
        ),
        slug: example.play.game.slug,
      }))}
    />
  </PageBand>
);

/*
 * The website, which is this one page: the band with the one way into
 * the app, then how Voydex works and how to install it (on a phone, how to
 * install it first, and without the pictures of the screens). Everything
 * else is the app. On a big screen all of it is larger (`front-grow` and
 * `front-fit`), in the wider column the shell gives it (`front-frame`).
 */
export const FrontPage = ({ art, playArt }: FrontPageProps) => (
  <div className="flex min-w-0 flex-col">
    <FrontBand art={art} playArt={playArt} />
    {/* A phone, the device it installs on, has Install first. */}
    <div className="front-grow mt-10 flex flex-col gap-12 sm:mt-14 sm:gap-16">
      <HowItWorksSection art={art} playArt={playArt} />
      <div className="max-md:order-first">
        <InstallSection />
      </div>
    </div>
  </div>
);

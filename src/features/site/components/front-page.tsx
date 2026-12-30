import type { PublicArt, PublicPlayArt } from "@/config/public-art";
import { ExamplePlay } from "@/features/site/components/example-play";
import { HowItWorksSection } from "@/features/site/components/how-it-works-section";
import { InstallSection } from "@/features/site/components/install-section";
import { PokemonRender } from "@/features/site/components/pokemon-render";
import {
  StartAction,
  StartNote,
} from "@/features/site/components/start-action";
import { frontShelfGames } from "@/features/site/data/front-shelf";
import { samplePlayTeam } from "@/features/site/data/sample-play";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageBand } from "@/shared/components/page/page-band";
import { Badge } from "@/shared/components/ui/badge";

/* The example Play's partner, the game's own face. */
const heroPartner = samplePlayTeam[0];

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
 * they drift in.
 */
const SHELF_COVERS_IN_VIEW = 20;

/* A picture of nothing, for a cover no one can see. */
const blankPicture =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/*
 * The shelf of the first screen, close under the words and the Play and as
 * wide as they are (a tablet has it along the bottom, edge to edge): every
 * game's cover in a row that drifts slowly past, so the page shows how far
 * Voydex reaches without saying it. Two copies of the row make the drift
 * endless. It is a moving picture, not a control: hidden from a screen
 * reader, and still when motion is turned off. A phone hides the shelf, so
 * there the covers that load at once load a blank picture instead of art no
 * one sees.
 */
const FrontShelf = ({ art }: { art: PublicArt }) => (
  <div
    aria-hidden
    data-front-shelf
    inert
    className="lg:front-fit absolute inset-x-0 bottom-6 overflow-hidden mask-x-from-85% max-sm:hidden lg:static lg:col-span-2 lg:mt-13 lg:mask-x-from-95%"
  >
    <div className="animate-shelf-drift flex w-max items-end motion-reduce:animate-none">
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-end gap-3 pr-3">
          {frontShelfGames.map((game, index) => {
            const className = "h-18 lg:h-21";

            return (
              <span key={game.slug} className="shrink-0">
                {copy === 0 && index < SHELF_COVERS_IN_VIEW ? (
                  <picture className="contents">
                    <source media="(width < 40rem)" srcSet={blankPicture} />
                    {art.gameCover({ className, eager: true, game })}
                  </picture>
                ) : (
                  art.gameCover({ className, game })
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

/*
 * The front page's band, as tall as the screen: the same band every page of
 * the app opens on. It holds only what a first visit needs: what Voydex is,
 * one line, the one way in and three facts, beside an example Play with its
 * partner standing on it, over the shelf of every game. The rest of the
 * page waits below, a scroll or a link in the bar away. Only this band wears
 * the faint Poké Ball: it is the front door's mark, not every page's.
 */
const FrontBand = ({ art, playArt }: FrontPageProps) => (
  <PageBand
    mark={
      <AppIcon
        icon={appIcons.product.caught}
        strokeWidth={1.25}
        className="size-full"
      />
    }
    className="grid min-h-[calc(100svh-var(--bar-h)-var(--band-step))] content-center items-center gap-x-14 gap-y-20 pt-6 pb-16 sm:pt-10 sm:pb-40 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-y-0 lg:pt-5 lg:pb-6"
  >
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
    {/*
     * The partner grows with the window, from 7rem on a small phone to
     * 13rem, and is smaller on a short window. It rises out of the card by
     * most of its height. Beside the words the column keeps that room above
     * the card, so a short window never pushes it into the bar. Stacked, the
     * gap above the card holds it. From 1024px the card and the partner
     * then grow or shrink together (`front-fit`).
     */}
    <div className="front-fit relative [--partner-rise:calc(var(--partner-size)*0.85)] [--partner-size:clamp(7rem,min(28vw,25svh),13rem)] sm:[--partner-rise:calc(var(--partner-size)*0.7)] lg:w-xl lg:pt-(--partner-rise)">
      {/* The Play's partner stands on its card, as on a step below. */}
      <PokemonRender
        art={art}
        pokemon={heroPartner}
        loading="eager"
        className="absolute -top-(--partner-rise) right-2 z-1 size-(--partner-size) object-contain sm:right-3 lg:top-0"
      />
      <ExamplePlay art={art} playArt={playArt} />
    </div>
    <FrontShelf art={art} />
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

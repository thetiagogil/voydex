import { Fragment } from "react";

import type { PublicArt, PublicPlayArt } from "@/config/public-art";
import type { ExamplePlay as ExamplePlayFacts } from "@/features/site/data/example-plays";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { Card } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* The badges' resting tilts, as the stamp card draws them. */
const stampTilts = [-6, 4, -3, 7, -5, 3, -7, 5];

const playtimeOf = (minutes: number) =>
  `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

/*
 * The example Play in the front page's band: one of Voydex's own cards,
 * drawn with the app's own pieces (the cover, the team as a Play's card
 * shows it, badge stamps, the progress bars). It is a picture, so it is one image to a screen
 * reader, described by its label, and inert: nothing inside it can be
 * focused. It is in view as the front page opens, so its pictures load at
 * once and are drawn with the page.
 */
export const ExamplePlay = ({
  art,
  example,
  playArt,
}: {
  art: PublicArt;
  example: ExamplePlayFacts;
  playArt: PublicPlayArt;
}) => (
  <Card
    role="img"
    aria-label={`An example Play: ${example.play.name}, ${example.play.status.toLowerCase()}, Trainer ${example.play.trainer}, ${playtimeOf(example.play.playtimeMinutes)}. ${example.progress.map((bar) => `${bar.label} ${bar.percent}%`).join(", ")}. Team: ${example.team.map((pokemon) => pokemon.name).join(", ")}. ${example.trophies.said}.`}
    inert
    className="text-ink w-full gap-0 text-left"
  >
    <div className="flex gap-4">
      {art.gameCover({
        className: "h-28 sm:h-33",
        eager: true,
        game: example.play.game,
      })}
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <p className="title-card">{example.play.name}</p>
        <StatusBadge tone="calm" className="mt-1.5">
          {example.play.status}
        </StatusBadge>
        <FactRow
          as="p"
          className="copy-note text-ink-2 mt-2"
          facts={[
            `Trainer ${example.play.trainer}`,
            playtimeOf(example.play.playtimeMinutes),
          ]}
        />
        <div className="mt-2 flex w-full flex-col gap-1.5">
          {example.progress.map((bar) => (
            <div
              key={bar.label}
              className="copy-label grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-2"
            >
              {bar.label}
              <Progress showValue value={bar.percent} aria-label={bar.label} />
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="mt-4.5 grid grid-cols-6 gap-1.5 sm:gap-2">
      {example.team.map((pokemon) => (
        <Fragment key={pokemon.slug}>
          {art.pokemonAvatar({ eager: true, pokemon })}
        </Fragment>
      ))}
    </div>
    {/* What it has won shares the card's width, with room between. */}
    <div className="mt-4 flex justify-between gap-1.5">
      {example.trophies.kind === "badges"
        ? example.trophies.badges.map((badge, index) => (
            <span key={badge.name} className="max-w-10.5 min-w-0 flex-1">
              {playArt.badgeStamp({
                eager: true,
                spriteSlug: badge.spriteSlug,
                tilt: stampTilts[index] ?? 0,
                type: badge.type,
              })}
            </span>
          ))
        : example.trophies.pokemon.map((pokemon) => (
            <span key={pokemon.slug} className="max-w-10.5 min-w-0 flex-1">
              {art.pokemonAvatar({ eager: true, pokemon })}
            </span>
          ))}
    </div>
  </Card>
);

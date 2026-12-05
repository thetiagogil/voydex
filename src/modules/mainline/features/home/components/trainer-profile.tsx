import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { HomeActivityHistory } from "@/modules/mainline/features/home/components/home-activity-history";
import type { HomeProfile } from "@/modules/mainline/features/home/types";
import { FavouritePokemonCard } from "@/modules/mainline/shared/components/favourite-pokemon-card";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { SectionHead } from "@/shared/components/section-head";
import { StatTile } from "@/shared/components/stat-tile";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

const formatHours = (minutes: number) =>
  `${Math.round(minutes / 60).toLocaleString("en")}h`;

/* The trainer card's figures: Plays, hours, Pokémon owned and regions. */
export const TrainerFigures = ({
  figures,
}: {
  figures: HomeProfile["figures"];
}) => (
  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-[repeat(4,auto)]">
    {[
      [figures.playCount.toLocaleString("en"), "Plays"],
      [formatHours(figures.minutes), "played"],
      [figures.ownedCount.toLocaleString("en"), "Pokémon owned"],
      [`${figures.visitedRegionCount}/${figures.regionCount}`, "regions"],
    ].map(([value, label]) => (
      <StatTile
        key={label}
        align="center"
        className="lg:min-w-24"
        label={label}
        value={value}
      />
    ))}
  </div>
);

/* A short section of the profile: its head, a link onward, one card. */
const ProfileSection = ({
  children,
  id,
  more,
  title,
}: {
  children: ReactNode;
  id: string;
  more?: { href: string; label: string };
  title: string;
}) => (
  <section aria-labelledby={id} className="flex flex-col gap-3">
    <SectionHead title={title} titleId={id} more={more} />
    <Card>{children}</Card>
  </section>
);

/*
 * Your trainer profile under the card: your activity history, the games
 * you've played and your favourite Pokémon, each short, each with a link to
 * its full page. Home shows it from 768px and You on a phone, so the two
 * never differ. The parent sets the gap between the sections.
 */
export const TrainerProfileSections = ({
  profile,
}: {
  profile: HomeProfile;
}) => (
  <>
    <ProfileSection id="home-activity" title="Activity history">
      <HomeActivityHistory instants={profile.momentInstants} />
    </ProfileSection>

    {profile.covers.length ? (
      <ProfileSection
        id="home-games"
        title="Your games"
        more={{
          href: appRoutes.mainlineCollectionGames,
          label: "Game collection",
        }}
      >
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {profile.covers.map((cover, index) => (
            <li
              key={cover.gameSlug ?? cover.gameName}
              /* One row: three on a phone, five from 640px. */
              className={cn(
                "grid place-items-center",
                index >= 3 && "max-sm:hidden",
              )}
            >
              <GameCover
                alt={cover.gameName}
                coverImageUrl={cover.coverImageUrl}
                gameName={cover.gameName}
                gameSlug={cover.gameSlug ?? undefined}
                size="token"
              />
            </li>
          ))}
        </ul>
      </ProfileSection>
    ) : null}

    {profile.favourites.length ? (
      <ProfileSection
        id="home-favourites"
        title="Favourite Pokémon"
        more={{
          href: appRoutes.mainlineCollectionFavourites,
          label: "Favourite collection",
        }}
      >
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {profile.favourites.map((favourite, index) => (
            <li
              key={favourite.formId}
              /* One row: three on a phone, four from 640px. */
              className={cn("min-w-0", index >= 3 && "max-sm:hidden")}
            >
              <FavouritePokemonCard favourite={favourite} size="sm" />
            </li>
          ))}
        </ul>
      </ProfileSection>
    ) : null}
  </>
);

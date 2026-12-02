import { PlayRecordingProvider } from "@/modules/mainline/features/plays/hub/client/play-recording";
import { MainlinePlayArchivedBanner } from "@/modules/mainline/features/plays/hub/shell/mainline-play-archived-banner";
import { MainlinePlayDockedBar } from "@/modules/mainline/features/plays/hub/shell/mainline-play-docked-bar";
import { MainlinePlayNavigation } from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation";
import { MainlinePlayDetails } from "@/modules/mainline/features/plays/hub/shell/top-section/mainline-play-details";
import { MainlinePlayTopSection } from "@/modules/mainline/features/plays/hub/shell/top-section/mainline-play-top-section";
import { PlayOpenedMarker } from "@/modules/mainline/features/plays/hub/shell/play-opened-marker";
import { PlayPhoneBar } from "@/modules/mainline/features/plays/hub/shell/phone/play-phone-bar";
import {
  PlayPhoneHead,
  PlayPhoneHeadProvider,
} from "@/modules/mainline/features/plays/hub/shell/phone/play-phone-head";
import { PlayTabBar } from "@/modules/mainline/features/plays/hub/shell/phone/play-tab-bar";
import {
  PlayViewSwitch,
  PlayViewToolProvider,
} from "@/modules/mainline/features/plays/hub/shell/phone/play-view-switch";
import { getPlayTitle } from "@/modules/mainline/features/plays/hub/shell/top-section/play-title";
import type {
  MainlinePlayShellData,
  PlayHeaderEditing,
} from "@/modules/mainline/features/plays/hub/types";

type MainlinePlayShellProps = {
  children: React.ReactNode;
  data: MainlinePlayShellData;
  editing?: PlayHeaderEditing;
  playId: string;
};

/*
 * A Play: its head, its sections and the docked bar. It wears the app's one
 * palette; the cover carries the game. On phones the Play has its own bars
 * instead: the red title bar with its name (which opens the folded head)
 * and the bottom bar with the + (`phone/`). Record is held here, so the +
 * and Overview's button record the same way.
 */
export const MainlinePlayShell = ({
  children,
  data,
  editing,
  playId,
}: MainlinePlayShellProps) => {
  /* Collectibles show for a game that has them, unless this Play turned them off. */
  const collectiblesTracked =
    data.collectiblesAvailable && data.tracking.collectibles;
  const navigation = (
    <MainlinePlayNavigation
      collectiblesAvailable={collectiblesTracked}
      playId={playId}
      storyTracked={data.tracking.story}
    />
  );

  const title = getPlayTitle(data);
  const gameName = data.play.game_name ?? "Unknown game";

  return (
    <PlayPhoneHeadProvider>
      <PlayRecordingProvider playId={playId}>
        {/* Phones keep one 16px step between the bar, the views' band and the page. */}
        <div className="flex w-full min-w-0 flex-col gap-4 md:gap-8">
          <PlayOpenedMarker playId={playId} />
          <PlayPhoneBar
            coverImageUrl={data.coverImageUrl}
            gameName={gameName}
            gameSlug={data.play.game_slug}
            playId={playId}
            title={title}
            versionGroupSlug={data.play.version_group_slug}
          />
          {/* Folded on phones, the head (and its docking) takes no room. */}
          <PlayPhoneHead>
            <MainlinePlayDockedBar
              coverImageUrl={data.coverImageUrl}
              gameName={gameName}
              navigation={
                <MainlinePlayNavigation
                  collectiblesAvailable={collectiblesTracked}
                  label="Play sections, docked"
                  playId={playId}
                  storyTracked={data.tracking.story}
                />
              }
              title={title}
            >
              <MainlinePlayTopSection
                data={data}
                details={<MainlinePlayDetails data={data} />}
                editing={editing}
                navigation={navigation}
              />
            </MainlinePlayDockedBar>
          </PlayPhoneHead>

          <PlayViewToolProvider>
            <div className="flex min-w-0 flex-col gap-4 md:gap-6">
              <PlayViewSwitch
                collectiblesAvailable={collectiblesTracked}
                playId={playId}
                storyTracked={data.tracking.story}
              />
              {data.play.archived_at ? (
                <MainlinePlayArchivedBanner
                  playId={playId}
                  playName={data.play.play_name ?? "Untitled Play"}
                />
              ) : null}
              {children}
            </div>
          </PlayViewToolProvider>
          <PlayTabBar
            playId={playId}
            pokedexMode={data.tracking.pokedexMode}
            storyTracked={data.tracking.story}
          />
        </div>
      </PlayRecordingProvider>
    </PlayPhoneHeadProvider>
  );
};

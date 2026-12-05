"use client";

import { useSearchParams } from "next/navigation";

import { useAppAccount } from "@/features/app-shell/components/app-account-provider";
import { TrainerCard } from "@/features/settings/components/trainer-card";
import { MainlineHomeRoute } from "@/modules/mainline/features/home/mainline-home-route";
import { MainlinePlaysPage } from "@/modules/mainline/features/plays/browse/mainline-plays-page";
import { useIsMobile } from "@/shared/hooks/use-mobile";

/*
 * Where the app opens, read on the device. From 768px it is Home: your
 * trainer card at its head. On a phone it is the Plays tab (Continue, then
 * your Plays), and your trainer profile is on You.
 */
export default function Page() {
  const account = useAppAccount();
  const query = useSearchParams();
  const isPhone = useIsMobile();
  const name = account.displayName ?? account.email;
  const get = (key: string) => query.get(key) ?? undefined;

  if (isPhone) {
    return (
      <MainlinePlaysPage
        view="active"
        requestedPlayId={query.get("play")}
        params={{
          game: get("game"),
          generation: get("generation"),
          q: get("q"),
          sort: get("sort"),
          status: get("status"),
          tag: get("tag"),
        }}
      />
    );
  }

  return (
    <MainlineHomeRoute
      requestedPlayId={query.get("play")}
      renderTrainerCard={({ figures, title }) => (
        <TrainerCard
          aside={figures}
          eyebrow={title}
          size="lg"
          icon={
            account.icon?.url
              ? {
                  name: account.icon.name,
                  typeSlug: account.icon.typeSlug,
                  url: account.icon.url,
                }
              : null
          }
          initial={name ? name.charAt(0).toUpperCase() : null}
          name={name}
          subtitle={
            account.trainerSince
              ? `Trainer since ${account.trainerSince}`
              : "Your trainer card"
          }
        />
      )}
    />
  );
}

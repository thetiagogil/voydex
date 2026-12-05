"use client";

import type { ComponentProps } from "react";

import { useAppAccount } from "@/features/app-shell/components/app-account-provider";
import { useAskLogOut } from "@/features/app-shell/client/sign-out";
import { YouPage } from "@/features/settings/components/you-page";
import {
  TrainerFigures,
  TrainerProfileSections,
  useTrainerProfile,
  useYouSummary,
} from "@/modules/mainline/public-you";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type YouPageProfile = ComponentProps<typeof YouPage>["profile"];

/* The You page: you and your figures, read on this device. */
const You = ({ profile }: { profile?: YouPageProfile }) => {
  const account = useAppAccount();
  const signOutAction = useAskLogOut();
  const summary = useYouSummary();

  return (
    <YouPage
      collection={summary?.collection}
      displayName={account.displayName}
      email={account.email}
      icon={account.icon}
      profile={profile}
      signOutAction={signOutAction}
      statistics={summary?.statistics}
      trainerSince={account.trainerSince}
    />
  );
};

/* A phone's You carries your trainer profile, which Home is from 768px. */
const PhoneYou = () => {
  const profile = useTrainerProfile();

  return (
    <You
      profile={{
        figures: <TrainerFigures figures={profile.figures} />,
        sections: <TrainerProfileSections profile={profile} />,
        title: profile.title,
      }}
    />
  );
};

export const YouRoute = () => (useIsMobile() ? <PhoneYou /> : <You />);

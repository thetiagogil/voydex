import { toast } from "sonner";

import {
  getTeamSharePath,
  type TeamShare,
} from "@/modules/mainline/shared/utils/team-share-code";

/* Whether this browser has its own share sheet, as phones do. */
export const canShareNatively = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

/* Puts a team's link on the clipboard and says so. */
export const copyTeamLink = async (link: string) => {
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied");
  } catch {
    toast.error("Your browser didn't allow copying. Try again.");
  }
};

/*
 * A team's link to the phone's own share sheet; copying is the fallback
 * where the browser has none or it fails.
 */
export const sendTeamLink = async (link: string) => {
  if (!canShareNatively()) {
    await copyTeamLink(link);
    return;
  }

  try {
    await navigator.share({ title: "Voydex team", url: link });
  } catch (shareError) {
    /* Closing the share sheet is not a failure. */
    if (
      shareError instanceof DOMException &&
      shareError.name === "AbortError"
    ) {
      return;
    }

    await copyTeamLink(link);
  }
};

/* A team as it is now, as a link on this site. */
export const getTeamLink = (share: TeamShare) =>
  `${window.location.origin}${getTeamSharePath(share)}`;

/*
 * Share, on a Play's Team and on a Plan: the phone's share sheet, or the
 * clipboard on a computer. Each press is the team as it is then; the link
 * never follows it.
 */
export const shareTeam = (share: TeamShare, isPhone: boolean) => {
  const link = getTeamLink(share);

  return isPhone ? sendTeamLink(link) : copyTeamLink(link);
};

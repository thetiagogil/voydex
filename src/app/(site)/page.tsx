import { PublicAppShell } from "@/features/app-shell/components/public-app-shell";
import { FrontPage } from "@/features/site/components/front-page";
import { publicPlayArt } from "@/modules/mainline/public-play-art";
import { publicArt } from "@/modules/reference/public-art";

/*
 * The front page, on the red band, so its bar is part of the red. Every
 * device sees it at `/`, one that uses the app too: its button reads
 * Continue once the device holds a Play.
 */
export default function Page() {
  return (
    <PublicAppShell bar="front">
      <FrontPage art={publicArt} playArt={publicPlayArt} />
    </PublicAppShell>
  );
}

import { appIcons } from "@/shared/components/labels/app-icon";
import { SectionHead } from "@/shared/components/page/section-head";
import { Button } from "@/shared/components/ui/button";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const SectionHeadSample = () => (
  <>
    <Specimen
      label="SectionHead"
      note="On the page ground, above a grid"
      ground="ground"
      className="items-stretch"
    >
      <SectionHead
        className="w-full"
        title="Latest moments"
        description="The last things you recorded in this Play."
        more={{ href: "#heads", label: "Open History" }}
      />
    </Specimen>
    <Specimen
      label="SectionHead with an icon, an aside and an action"
      ground="ground"
      className="items-stretch"
    >
      <SectionHead
        className="w-full"
        icon={appIcons.actions.settings}
        title="Team check"
        aside="Read at level 50"
        action={<Button variant="secondary">Edit</Button>}
      />
    </Specimen>
  </>
);

export const pageSamples: GallerySamples = {
  "section-head": { Sample: SectionHeadSample },
};

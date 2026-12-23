import type { ReactNode } from "react";

import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import { EmptyState } from "@/shared/components/surfaces/empty-state";

const problemArt = {
  name: "Ditto",
  url: getPokemonFormImageUrl({ name: "Ditto", slug: "ditto" }),
};

/* A team link with no team to show or import: what is wrong and a way on. */
export const SharedTeamProblem = ({
  action,
  description,
  pageTitle,
  title,
}: {
  action: ReactNode;
  description: string;
  /* The page's own name, over what went wrong. */
  pageTitle: string;
  title: string;
}) => (
  <div className="flex flex-col gap-4 sm:gap-6">
    <PageBand>
      <PageHeader title={pageTitle} />
    </PageBand>
    <EmptyState
      action={action}
      art={problemArt}
      description={description}
      headingLevel="h2"
      title={title}
    />
  </div>
);

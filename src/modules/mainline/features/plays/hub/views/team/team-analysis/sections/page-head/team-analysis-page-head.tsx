import { PageHeader } from "@/shared/components/page-header";

export const TeamAnalysisPageHead = ({
  description,
}: {
  description: string;
}) => {
  return (
    <PageHeader
      headingLevel="h2"
      title="Team analysis"
      description={description}
      /* On a phone the Analysis tab names the page: its one line stays. */
      namedByTab
      className="pt-0 sm:pt-0"
    />
  );
};

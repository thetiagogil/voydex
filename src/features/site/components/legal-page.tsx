import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import {
  legalTexts,
  legalUpdatedOn,
  type LegalPageKind,
} from "@/features/site/components/legal-text";

/* Paragraphs and lists inside a legal card, at the app's reading size. */
const legalBodyClassName =
  "copy-body text-ink-2 flex flex-col gap-3 leading-relaxed [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5";

/*
 * Privacy and Terms, from the footer: the short
 * version first, then each part in its own card.
 */
export const LegalPage = ({ kind }: { kind: LegalPageKind }) => {
  const page = legalTexts[kind];

  return (
    <div className="mx-auto flex w-full max-w-189 flex-col">
      {/* The band every page opens on, as wide as the reading column. */}
      <PageBand className="max-w-[calc(47.25rem+2*var(--page-gutter))]">
        <PageHeader
          title={page.title}
          description={page.description}
          note={`Last updated ${legalUpdatedOn}`}
        />
      </PageBand>
      <div className="mt-7 flex flex-col gap-4">
        <DetailSectionCard title="In short">
          <div className={legalBodyClassName}>{page.summary}</div>
        </DetailSectionCard>
        {page.sections.map((section) => (
          <DetailSectionCard key={section.title} title={section.title}>
            <div className={legalBodyClassName}>{section.body}</div>
          </DetailSectionCard>
        ))}
      </div>
    </div>
  );
};

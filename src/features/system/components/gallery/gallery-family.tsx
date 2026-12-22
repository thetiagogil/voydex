import { TextLink } from "@/shared/components/actions/text-link";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { DetailSectionRows } from "@/shared/components/surfaces/detail-section-rows";

import { catalogue } from "../../catalogue/data/catalogue";
import type { CatalogueEntry, CatalogueFamily } from "../../catalogue/types";
import { readFamilyLevels } from "../../catalogue/utils/family-levels";
import { findEntry } from "../../catalogue/utils/find-entry";
import { CatalogueText } from "./catalogue-text";
import { GalleryEntry } from "./gallery-entry";
import { GalleryGuide } from "./gallery-guide";
import { GallerySection } from "./gallery-parts";

const LevelEntries = ({ entries }: { entries: readonly CatalogueEntry[] }) => (
  <div className="flex flex-col gap-8">
    {entries.map((entry) => (
      <GalleryEntry key={entry.id} entry={entry} />
    ))}
  </div>
);

/* The rows people look for here that live with another family. */
const SeeAlso = ({ ids }: { ids: readonly string[] }) => (
  <p className="copy-body text-ink-2">
    See also, in another family:{" "}
    {ids.map((id, index) => (
      <span key={id}>
        {index ? ", " : null}
        <TextLink href={`#${id}`}>
          {findEntry(catalogue, id).entry.job}
        </TextLink>
      </span>
    ))}
  </p>
);

/*
 * One family: which piece to pick, then its rows from the ones any screen
 * can use to the parts no screen touches, which stay folded.
 */
export const GalleryFamily = ({ family }: { family: CatalogueFamily }) => (
  <GallerySection
    id={family.id}
    title={family.title}
    description={family.intro && <CatalogueText text={family.intro} />}
  >
    {family.guides?.map((guide) => (
      <GalleryGuide key={guide.question} guide={guide} />
    ))}
    {family.seeAlso ? <SeeAlso ids={family.seeAlso} /> : null}
    {readFamilyLevels(family).map(({ entries, id, note, title }) =>
      id === "inside" ? (
        <DetailSectionRows key={id} defaultOpen={[]}>
          <DetailSectionCard
            id={`${family.id}-inside`}
            layout="row"
            headingLevel={3}
            title={title}
            summary={`${entries.length} ${entries.length === 1 ? "piece" : "pieces"}`}
            description={note}
          >
            <LevelEntries entries={entries} />
          </DetailSectionCard>
        </DetailSectionRows>
      ) : (
        <div key={id} className="mt-2 flex flex-col gap-4">
          <div>
            <h3 className="title-section">{title}</h3>
            <p className="copy-body text-ink-2">{note}</p>
          </div>
          <LevelEntries entries={entries} />
        </div>
      ),
    )}
  </GallerySection>
);

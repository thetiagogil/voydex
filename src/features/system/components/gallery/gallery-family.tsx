import { TextLink } from "@/shared/components/actions/text-link";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";

import { catalogue } from "../../catalogue/data/catalogue";
import type { CatalogueFamily } from "../../catalogue/types";
import { readFamilyLevels } from "../../catalogue/utils/family-levels";
import { findEntry } from "../../catalogue/utils/find-entry";
import { toFamilyHref, toPieceHref } from "./gallery-address";
import { GalleryCard } from "./gallery-card";
import { GallerySection } from "./gallery-parts";

/* One family as pictures, a level at a time. */
export const GalleryFamily = ({
  family,
  levelId,
}: {
  family: CatalogueFamily;
  levelId: string | null;
}) => {
  const levels = readFamilyLevels(family);
  const level = levels.find(({ id }) => id === levelId) ?? levels[0];

  return (
    <GallerySection id={family.id} title={family.title}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl
          ariaLabel="Which pieces"
          value={level.id}
          options={levels.map(({ entries, id, title }) => ({
            count: entries.length,
            href: toFamilyHref(family.id, id),
            label: title,
            value: id,
          }))}
        />
        <p className="copy-meta text-ink-2">{level.note}</p>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {level.entries.map((entry) => (
          <li key={entry.id} className="min-w-0">
            <GalleryCard entry={entry} />
          </li>
        ))}
      </ul>
      {family.seeAlso ? (
        <p className="copy-meta text-ink-2">
          With another family:{" "}
          {family.seeAlso.map((id, index) => (
            <span key={id}>
              {index ? ", " : null}
              <TextLink href={toPieceHref(id)}>
                {findEntry(catalogue, id).entry.job}
              </TextLink>
            </span>
          ))}
        </p>
      ) : null}
    </GallerySection>
  );
};

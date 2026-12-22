import type { ReactNode } from "react";

import { Badge } from "@/shared/components/ui/badge";

import type { CatalogueEntry } from "../../catalogue/types";
import { describeComponents } from "../../catalogue/utils/describe-components";
import { CatalogueText } from "./catalogue-text";
import { GalleryPhone } from "./gallery-phone";
import { findSample } from "./samples/gallery-samples";

/* The list joins its notes in one line, here each starts its own. */
const toSentence = (note: string) =>
  note.charAt(0).toUpperCase() + note.slice(1);

const EntryFact = ({
  lines,
  title,
}: {
  lines: readonly string[];
  title: string;
}) => (
  <div className="min-w-0">
    <dt className="copy-strong">{title}</dt>
    {lines.map((line) => (
      <dd key={line} className="copy-meta text-ink-2 mt-1 wrap-anywhere">
        <CatalogueText text={toSentence(line)} />
      </dd>
    ))}
  </div>
);

const SampleSide = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) => (
  <div role="group" aria-label={title} className="flex min-w-0 flex-col gap-2">
    <p className="copy-strong max-md:hidden">{title}</p>
    {children}
  </div>
);

/*
 * One row of the catalogue: its job and names, what it offers, and its live
 * looks on a desktop beside the same looks in a phone's window. On a phone
 * the page is that window already, so it draws them once.
 */
export const GalleryEntry = ({ entry }: { entry: CatalogueEntry }) => {
  const sample = findSample(entry.id);
  const titleId = `${entry.id}-title`;

  return (
    <article
      id={entry.id}
      aria-labelledby={titleId}
      className="border-line flex scroll-mt-6 flex-col gap-4 border-t pt-6"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h4 id={titleId} className="title-card">
            <CatalogueText text={entry.job} />
          </h4>
          {sample ? null : <Badge>No sample yet</Badge>}
        </div>
        <p className="copy-body text-ink-2 wrap-anywhere">
          <CatalogueText text={describeComponents(entry)} />
        </p>
      </div>
      <dl className="grid gap-x-6 gap-y-3 md:grid-cols-3">
        <EntryFact title="Options" lines={entry.options} />
        <EntryFact title="On a phone" lines={[entry.phone]} />
        <EntryFact title="Never" lines={entry.never} />
      </dl>
      {sample ? (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_auto]">
          <SampleSide title="Desktop">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))] gap-4">
              <sample.Sample />
            </div>
          </SampleSide>
          <div className="max-md:hidden">
            <SampleSide title="Phone">
              <GalleryPhone
                id={entry.id}
                name={entry.names[0] ?? entry.job}
                phoneHeight={sample.phoneHeight}
              />
            </SampleSide>
          </div>
        </div>
      ) : null}
    </article>
  );
};

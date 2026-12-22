import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Card } from "@/shared/components/ui/card";

import { catalogue } from "../../catalogue/data/catalogue";
import type { CatalogueGuide } from "../../catalogue/types";
import { describeMainPiece } from "../../catalogue/utils/describe-components";
import { findEntry } from "../../catalogue/utils/find-entry";
import { CatalogueText } from "./catalogue-text";

/*
 * "Which one?" for pieces that look alike: each need beside the piece for
 * it, which goes to its row.
 */
export const GalleryGuide = ({
  guide: { picks, question },
}: {
  guide: CatalogueGuide;
}) => (
  <Card size="sm">
    <h3 className="title-card">{question}</h3>
    <ul className="grid gap-2 md:grid-cols-2">
      {picks.map(({ id, use, when }) => (
        <li key={when}>
          <a
            href={`#${id}`}
            className="tile-link focus-ring grid h-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"
          >
            <span className="copy-body text-ink-2">{when}</span>
            <AppIcon
              icon={appIcons.actions.continue}
              size="sm"
              className="text-ink-3"
            />
            <span className="copy-meta text-ink-2 min-w-0 wrap-anywhere">
              <CatalogueText
                text={use ?? describeMainPiece(findEntry(catalogue, id).entry)}
              />
            </span>
          </a>
        </li>
      ))}
    </ul>
  </Card>
);

import { LibraryNewPresetButton } from "@/modules/mainline/features/library/components/library-new-preset-button";
import { LibraryNewButton } from "@/modules/mainline/features/library/components/library-new-button";
import { LibraryBrowser } from "@/modules/mainline/features/library/sections/library-browser";
import type {
  LibraryPageData,
  LibraryTab,
} from "@/modules/mainline/features/library/types";
import { PageHeader } from "@/shared/components/page/page-header";

/*
 * Library: the challenge rules, presets and tags you keep for every Play,
 * in one place to make, rename and delete them. A Play shows only
 * its own and adds more from a picker that links here. Each tab starts
 * with a fresh search.
 */
export const MainlineLibraryPage = ({
  data,
  tab,
}: {
  data: LibraryPageData;
  tab: LibraryTab;
}) => (
  <div className="flex flex-col gap-4 md:gap-6">
    <LibraryBrowser
      key={tab}
      data={data}
      tab={tab}
      head={
        <PageHeader
          title="Library"
          description="Your rules, presets and tags, ready for every Play. Fix a name here and it changes everywhere."
          quietOnPhones
          action={
            tab === "rules" ? (
              <LibraryNewButton noun="rule" kinds={data.kinds} />
            ) : tab === "presets" ? (
              <LibraryNewPresetButton kinds={data.kinds} rules={data.rules} />
            ) : (
              <LibraryNewButton noun="tag" />
            )
          }
        />
      }
    />
  </div>
);

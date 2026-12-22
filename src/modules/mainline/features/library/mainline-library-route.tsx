"use client";

import { libraryPageRead } from "@/modules/mainline/features/library/client/library-page-query";
import { MainlineLibraryPage } from "@/modules/mainline/features/library/mainline-library-page";
import type { LibraryTab } from "@/modules/mainline/features/library/types";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";

/* The Library, read on the device. */
export const MainlineLibraryRoute = ({ tab }: { tab: LibraryTab }) => {
  const data = useLocalPageData(libraryPageRead.key, libraryPageRead.read);

  return <MainlineLibraryPage data={data} tab={tab} />;
};

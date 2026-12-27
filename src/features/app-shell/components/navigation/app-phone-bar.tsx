"use client";

import { Suspense, type ReactNode } from "react";

import { usePathname, useSearchParams } from "next/navigation";

import { BrandLink } from "@/features/app-shell/components/navigation/brand-link";
import {
  getPhoneBarPage,
  isPlayPath,
} from "@/features/app-shell/utils/app-navigation";
import {
  PhoneBarSearch,
  PhoneBarTitle,
  PhoneBarTitleProvider,
  PhoneBarToolSlot,
  PhoneTitleBar,
} from "@/shared/components/page/phone-title-bar";

/*
 * Phones, outside a Play: the red title bar with the page's name, a back
 * arrow on a page you reach from another, and at its end the app's search,
 * then the page's own tools (`PhoneBarTools`: New Play on Plays). A page the bar
 * has no name for shows the V and the name. A Play draws its own.
 */
export const AppPhoneBar = () => (
  /*
   * The query is read on the device only: the build draws the bar from the
   * path, and a Settings section's own name follows once the page opens.
   */
  <Suspense fallback={<PhoneBar search={null} />}>
    <PhoneBarWithQuery />
  </Suspense>
);

const PhoneBarWithQuery = () => <PhoneBar search={useSearchParams()} />;

const PhoneBar = ({
  search,
}: {
  search: Pick<URLSearchParams, "get"> | null;
}) => {
  const pathname = usePathname();

  if (isPlayPath(pathname)) return null;

  const page = getPhoneBarPage(pathname, search);

  return (
    <PhoneTitleBar
      back={page?.back}
      trailing={
        <>
          <PhoneBarSearch />
          <PhoneBarToolSlot />
        </>
      }
      title={page ? <PhoneBarTitle>{page.title}</PhoneBarTitle> : <BrandLink />}
    />
  );
};

/* Tells page heads what the phone's title bar already says. */
export const AppPhoneTitleProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const pathname = usePathname();
  const title = isPlayPath(pathname)
    ? null
    : (getPhoneBarPage(pathname)?.title ?? null);

  return (
    <PhoneBarTitleProvider value={title}>{children}</PhoneBarTitleProvider>
  );
};

"use client";

import type { ReactNode } from "react";

import { usePathname } from "next/navigation";

import { BrandLink } from "@/features/app-shell/components/navigation/brand-link";
import {
  getPhoneBarPage,
  isPlayPath,
} from "@/features/app-shell/utils/app-navigation";
import {
  PhoneBarTitle,
  PhoneBarTitleProvider,
  PhoneTitleBar,
} from "@/shared/components/phone-title-bar";

/*
 * Phones, outside a Play: the red title bar with the page's name (the V and
 * the name on Home), and a back arrow on a page you reach from another. A
 * Play draws its own.
 */
export const AppPhoneBar = () => {
  const pathname = usePathname();

  if (isPlayPath(pathname)) return null;

  const page = getPhoneBarPage(pathname);

  return (
    <PhoneTitleBar
      back={page?.back}
      title={
        page ? (
          <PhoneBarTitle>{page.title}</PhoneBarTitle>
        ) : (
          <BrandLink leavesApp />
        )
      }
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

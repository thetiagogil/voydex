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
  PhoneBarToolSlot,
  PhoneTitleBar,
} from "@/shared/components/phone-title-bar";

/*
 * Phones, outside a Play: the red title bar with the page's name, a back
 * arrow on a page you reach from another, and the page's own tools at its
 * end (`PhoneBarTools`: New Play on Plays). A page the bar
 * has no name for shows the V and the name. A Play draws its own.
 */
export const AppPhoneBar = () => {
  const pathname = usePathname();

  if (isPlayPath(pathname)) return null;

  const page = getPhoneBarPage(pathname);

  return (
    <PhoneTitleBar
      back={page?.back}
      trailing={<PhoneBarToolSlot />}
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

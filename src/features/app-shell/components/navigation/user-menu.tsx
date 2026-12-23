"use client";

import { Link } from "@/shared/components/actions/link";
import { usePathname } from "next/navigation";

import { toggleShowTips, useShowTips } from "@/shared/hooks/use-show-tips";
import { useAppAccount } from "@/features/app-shell/components/app-account-provider";
import { useWayOut } from "@/features/app-shell/client/sign-out";
import { AccountAvatar } from "@/features/app-shell/components/navigation/account-avatar";
import {
  accountLink,
  isCurrentLink,
  libraryLink,
} from "@/features/app-shell/utils/app-navigation";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PlainButton } from "@/shared/components/actions/plain-button";
import { MenuOptionContent } from "@/shared/components/overlays/menu-option-content";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

/*
 * You on the top bar: your icon opens Library, Settings, "Show tips" and
 * the one way out, nothing more (your profile lives on its page). The way out is Log
 * out once you're logged in and Leave the app before that, the same row in
 * the same place, and both end on Log in, so there is no Log in row. A
 * floating layer, so it takes the float shadow and no edge. Phones reach
 * the same things from the You page instead.
 */
export const UserMenu = () => {
  const account = useAppAccount();
  const wayOut = useWayOut();
  const pathname = usePathname();
  const showTips = useShowTips();
  const isSettingsCurrent = isCurrentLink(pathname, accountLink);
  const isLibraryCurrent = isCurrentLink(pathname, libraryLink);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<PlainButton variant="picture" aria-label="You" />}
      >
        {/*
         * Your Pokémon (or your initial in your trainer colour) in a white
         * band: yours, a sticker like the other things you own.
         */}
        <AccountAvatar
          account={account}
          fallbackClassName="transition-[filter] group-hover/avatar:brightness-95 group-aria-expanded/avatar:brightness-95"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(20rem,calc(100vw-2rem))]"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={<Link href={libraryLink.href} />}
            aria-current={isLibraryCurrent ? "page" : undefined}
          >
            <MenuOptionContent
              active={isLibraryCurrent}
              description="Your rules and tags"
              leading={
                <AppIcon icon={appIcons.views.mainline.library} size="lg" />
              }
              title={libraryLink.label}
            />
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href={accountLink.href} />}
            aria-current={isSettingsCurrent ? "page" : undefined}
          >
            <MenuOptionContent
              active={isSettingsCurrent}
              description="Profile, look and feel"
              leading={<AppIcon icon={appIcons.actions.settings} size="lg" />}
              title={accountLink.label}
            />
          </DropdownMenuItem>
          <DropdownMenuItem onClick={toggleShowTips}>
            <MenuOptionContent
              description="Light up what says more, or press ?"
              leading={<AppIcon icon={appIcons.status.info} size="lg" />}
              title={showTips ? "Hide tips" : "Show tips"}
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <form action={wayOut.action}>
          <DropdownMenuItem
            variant="destructive"
            render={<button type="submit" className="w-full" />}
            nativeButton
            className="mt-1"
          >
            {/* The same row as Settings: its icon on the 36px tile. */}
            <MenuOptionContent
              description={wayOut.description}
              leading={<AppIcon icon={appIcons.actions.signOut} size="lg" />}
              leadingClassName="bg-danger-soft text-danger-deep"
              title={wayOut.title}
            />
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

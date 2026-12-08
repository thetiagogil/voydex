import type { ComponentProps } from "react";

import { getProfileIconTintStyle } from "@/config/profile-icons";
import type { AppAccount } from "@/features/app-shell/types";
import { getAccountInitial } from "@/features/app-shell/utils/account-display";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar";

/*
 * Your icon on the bars: the Pokémon you picked on a pale wash of its type, or
 * your initial in your trainer colour until you pick one (and while its picture
 * loads or can't show).
 */
export const AccountAvatar = ({
  account,
  fallbackClassName,
  size,
}: {
  account: AppAccount;
  fallbackClassName?: string;
  size?: ComponentProps<typeof Avatar>["size"];
}) => (
  <Avatar
    size={size}
    aria-hidden
    className={account.icon?.url ? "type-tint" : undefined}
    style={
      account.icon?.url
        ? getProfileIconTintStyle(account.icon.typeSlug)
        : undefined
    }
  >
    {account.icon?.url ? (
      /* The trainer's own icon, not a Pokémon to look over. */
      <AvatarImage
        data-no-pokemon-tip="trainer"
        src={account.icon.url}
        alt=""
      />
    ) : null}
    <AvatarFallback className={fallbackClassName}>
      {getAccountInitial(account)}
    </AvatarFallback>
  </Avatar>
);

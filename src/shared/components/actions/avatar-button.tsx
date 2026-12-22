import type { ComponentProps } from "react";

/*
 * A round button that is a picture, such as your icon on the top bar: a
 * 36px sticker in its white band. The picture inside dims a little under
 * the pointer and while its menu is open (`group-hover/avatar`).
 */
export const AvatarButton = (
  props: Omit<ComponentProps<"button">, "className" | "type">,
) => (
  <button
    type="button"
    className="group/avatar bubble grid size-9 place-items-center rounded-full"
    {...props}
  />
);

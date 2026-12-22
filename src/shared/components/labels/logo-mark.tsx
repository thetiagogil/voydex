import { cn } from "@/shared/utils/cn";

import logoMarkShape from "./logo-mark-shape.json";

type LogoMarkProps = {
  className?: string;
};

/*
 * The "V" mark: the V of the Voydex name, in Baloo 2, drawn in white on a
 * round action-red disc (round like the top bar's pill and the avatar). The
 * app icons are drawn from the same shape (`logo-mark-shape.json`,
 * `npm run icons:generate`). It is a picture, so it never joins a link's
 * name. Size it with `size-*`.
 */
export const LogoMark = ({ className }: LogoMarkProps) => {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-action inline-grid size-9 shrink-0 place-items-center rounded-full text-white",
        className,
      )}
    >
      <svg viewBox="0 0 512 512" className="size-full">
        <path d={logoMarkShape.path} fill="currentColor" />
      </svg>
    </span>
  );
};

import { Link } from "@/shared/components/actions/link";
import type { ComponentProps, ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

type TextLinkBaseProps = {
  /*
   * `forward` ends with an arrow (onward, such as "Open team"). Going back
   * up a level is a secondary button in the page's head, never a link.
   * `down` and `up` end with the fold's small arrow, for words that show
   * more in place and fold it again ("All 11", "Show fewer"), their tap
   * 44px on a phone.
   */
  arrow?: "down" | "forward" | "up";
  children: ReactNode;
  className?: string;
  /*
   * `sm` is 13px words for a short link alone in a tight place (beside a
   * field's label, in a tip), its tap reaching past them. Otherwise the
   * link takes the size of the words around it.
   */
  size?: "sm";
  /*
   * A link on its own line, 36px tall with room for an icon, the same on a
   * phone, where its tap reaches 44px (and 4px past its words each side, so
   * a short one such as "Go" is a full tap). On by default with the forward
   * arrow; without it the link sits inside a sentence.
   */
  standalone?: boolean;
  /*
   * `action` is the link red; `quiet` is secondary ink (a footer, a
   * breadcrumb); `inherit` takes the colour of the sentence it sits in (a
   * warning's own ink), always underlined so it still reads as a link.
   */
  tone?: "action" | "inherit" | "quiet";
};

type TextLinkProps = TextLinkBaseProps &
  (
    | ({ href: string } & Omit<
        ComponentProps<typeof Link>,
        "children" | "className" | "href"
      >)
    | ({ href?: undefined } & Omit<
        ComponentProps<"button">,
        "children" | "className" | "type"
      >)
  );

const toneClassNames = {
  action: "font-extrabold text-link",
  inherit: "font-extrabold text-current underline",
  quiet: "font-bold text-ink-2 hover:text-ink",
};

/*
 * The one text link: words that go somewhere or do one small thing, never
 * a button in disguise. Red and extrabold, underlined under the pointer.
 * Without `href` it is a button that reads as a link, such as "See all".
 */
export const TextLink = ({
  arrow,
  children,
  className,
  size,
  standalone = arrow === "forward",
  tone = "action",
  ...props
}: TextLinkProps) => {
  const classNames = cn(
    "rounded-xs underline-offset-3 hover:underline focus-ring",
    toneClassNames[tone],
    size === "sm" &&
      "text-13 relative after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-['']",
    standalone &&
      "text-15 relative inline-flex min-h-9 items-center gap-1.5 max-md:after:absolute max-md:after:-inset-y-1 max-md:after:-inset-x-1 max-md:after:content-['']",
    /* A fold's words stand alone, so a thumb gets 44px, as a link on its own line. */
    arrow &&
      arrow !== "forward" &&
      "relative inline-flex items-center gap-1 max-md:after:absolute max-md:after:-inset-x-1 max-md:after:-inset-y-3.5 max-md:after:content-['']",
    className,
  );
  const content = (
    <>
      {children}
      {arrow === "forward" ? (
        <AppIcon icon={appIcons.actions.continue} size="sm" aria-hidden />
      ) : arrow ? (
        <AppIcon
          icon={appIcons.actions.expand}
          size="sm"
          aria-hidden
          className={cn(
            "transition-transform motion-reduce:transition-none",
            arrow === "up" && "rotate-180",
          )}
        />
      ) : null}
    </>
  );

  if (props.href !== undefined) {
    return (
      <Link
        {...props}
        data-slot="text-link"
        data-control="text-link"
        data-size={standalone ? "standalone" : "inline"}
        className={classNames}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      {...(props as ComponentProps<"button">)}
      data-slot="text-link"
      data-control="text-link"
      data-size={standalone ? "standalone" : "inline"}
      className={classNames}
    >
      {content}
    </button>
  );
};

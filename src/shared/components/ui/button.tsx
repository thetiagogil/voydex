import { ButtonPendingSpinner } from "@/shared/components/ui/button-pending-spinner";
import { cn } from "@/shared/utils/cn";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

/*
 * Every button is Nunito and a pill, in two heights, and there are two
 * looks. `default` is the page's main action: solid action red on a soft
 * shadow, the one thing on a page that lifts. Every other button you press is
 * white with a thin outline, the same on the wall, on a band and inside a
 * card: `secondary` is the quiet action (pressed, as a switch such as the
 * favourite heart, it fills with the blue like every pick) and `destructive`
 * the same button for an action that removes something, its words in wine.
 * `quiet` is that button stepped back, for a small tool beside a section's
 * title or at a list's foot (mark all, collapse, see details, Archived): the
 * outline alone with softer words and no white fill, so it never draws the
 * eye from what the section holds.
 * `inverse` is the main action on the action colour itself (the front page's
 * red), white with the action's ink. `ghost` is bare words or a bare icon,
 * and only inside something that already has its own outline: a field (show
 * or hide a password, clear a search), a calendar's days, a menu's row, a
 * breadcrumb's picker, the more-actions dots in a card's corner. It shows
 * `aria-pressed`. A button that stands on its own on a page is never
 * `ghost`. `bar` is a white icon on the phone's red title bar (back, search,
 * a page's + or Save), a soft white wash under the finger. `well` is a tool on
 * the red top bar (the search, the offline status): a darker red pill with
 * white words and no outline, so the page you are on stays the bar's one white
 * pill. Words that go somewhere are a
 * `TextLink`, not a button. A switched-off button keeps its own colour, paler
 * and without its shadow, whether it is `disabled` or only `aria-disabled`
 * (one that keeps focus).
 *
 * `pending` is the one look of a button whose action is running (a save, a
 * restore, a log in): it ignores presses at once, keeps its focus and its
 * words, and once the wait passes 200ms a `Spinner` takes its icon's place
 * (before the words when it has none) and the red button loses its shadow. It
 * never turns pale, even if also `disabled`, so its words stay readable. A
 * button never swaps its words for "Saving…".
 */
const buttonStyles = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-full bg-clip-padding border-[1.5px] border-transparent font-sans whitespace-nowrap transition-[background-color,color,box-shadow] duration-120 ease-out select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-busy:cursor-wait aria-busy:disabled:opacity-100 aria-busy:aria-disabled:opacity-100 has-[>[data-slot=spinner]]:shadow-none has-[>[data-slot=spinner]]:[&>svg:not([data-slot=spinner])]:hidden aria-invalid:border-danger [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus-ring",
  {
    variants: {
      variant: {
        default:
          "bg-action bg-clip-border font-extrabold text-white shadow-button hover:bg-action-deep active:bg-action-lip active:shadow-button-pressed aria-expanded:bg-action-deep disabled:shadow-none aria-disabled:shadow-none",
        secondary:
          "border-lip bg-surface font-bold text-ink hover:bg-hover aria-expanded:bg-hover aria-pressed:border-transparent aria-pressed:bg-calm aria-pressed:text-white aria-pressed:hover:bg-calm-ink",
        destructive:
          "border-lip bg-surface font-bold text-danger-deep hover:bg-danger-soft aria-expanded:bg-danger-soft",
        quiet: "border-lip text-ink-2 hover:bg-hover hover:text-ink font-bold",
        inverse:
          "bg-surface bg-clip-border font-extrabold text-action-ink shadow-button hover:bg-action-soft active:shadow-button-pressed",
        ghost:
          "font-bold text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink aria-pressed:bg-select-soft aria-pressed:text-select-ink",
        bar: "text-white hover:bg-(--bar-hover) active:bg-(--bar-hover) aria-expanded:bg-(--bar-hover) [&_svg:not([class*='size-'])]:size-5",
        well: "bg-action-lip bg-clip-border font-bold text-white hover:bg-action-deep aria-expanded:bg-action-deep",
        /*
         * A picker at the end of a page trail (a Codex entry's Pokémon):
         * read as the link beside it with a chevron, never as a button.
         */
        trail:
          "text-ink-2 hover:text-ink rounded-xs underline-offset-3 hover:underline",
      },
      size: {
        /*
         * One height for a button on a page, in a card, a row, a sheet or a
         * dialog: 36px on every screen, the same as a tab, a pill and a
         * chip; on phones its tap reaches 44px round it (6px past its
         * outline, from inside it), so everything
         * in a row is level and no button outweighs what it sits beside. A
         * page's one call to action is told by its red, not by its size.
         * `lg` (48px) is only for a button that sits with fields, which are
         * 48px: a sign-in screen's button, the trainer step's Continue, a
         * button in a field's row. The
         * front page's Start is `lg` too, alone on its page.
         */
        default:
          "h-9 gap-1.5 px-3 text-13 max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5 max-md:after:content-[''] has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-4.5 text-15 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-9 [&_svg]:translate-none max-md:after:absolute max-md:after:-inset-1.5 max-md:after:content-['']",
        /*
         * Drawn at 28px; on phones its tap reaches 44px round it (8px past
         * the button, counted from inside its 1.5px outline).
         */
        "icon-xs":
          "size-7 [&_svg]:translate-none [&_svg:not([class*='size-'])]:size-3.5 max-md:after:absolute max-md:after:inset-[-9.5px] max-md:after:content-['']",
        /*
         * 48px, only for the one action in the phone's bottom bar (a Play's
         * red +), level with the bar's 48px tabs.
         */
        "icon-lg":
          "size-12 [&_svg]:translate-none [&_svg:not([class*='size-'])]:size-6",
      },
      /*
       * A long label (a milestone's name) wraps onto a second line on
       * phones instead of running out of the button, which then grows from
       * its 36px.
       */
      wrap: {
        true: "h-auto min-h-9 py-1.5 text-left whitespace-normal sm:whitespace-nowrap",
      },
    },
    compoundVariants: [
      /*
       * The page's main action keeps the one height and takes the words of
       * a tab (15px, with the 16px icon that goes with them), so the red
       * button never reads smaller than the tabs it sits near.
       */
      {
        variant: "default",
        size: "default",
        className: "text-15 [&_svg:not([class*='size-'])]:size-4",
      },
      /*
       * A label that wraps keeps tight lines, so one line with its padding
       * and outline still fits the 36px every button stands at (#544).
       * Here, after the text size, because a text size drops an earlier
       * line height when the classes merge. A tight line puts the words
       * lower in it than an open one does, so its icon lifts less to sit
       * on their capitals (#552).
       */
      {
        wrap: true,
        className: "leading-tight [&_svg]:[translate:0_-0.025em]",
      },
      /*
       * The trail's own size: its words, no height of its own. On phones
       * its tap reaches 12px past its words above and below, a whole 44px.
       */
      {
        variant: "trail",
        size: "default",
        className:
          "copy-label! h-auto max-w-full gap-1 px-1 py-0.5 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 max-md:after:-inset-y-3",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/*
 * The classes for anything that looks like a button, merged so a variant's
 * border always wins over the base one (a link styled as a button looks
 * like a real one).
 */
const buttonVariants = (options?: Parameters<typeof buttonStyles>[0]) =>
  cn(buttonStyles(options));

const ignorePress = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

const Button = ({
  className,
  variant = "default",
  size = "default",
  wrap,
  pending = false,
  onClick,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonStyles> & {
    /* The action this button started is running. */
    pending?: boolean;
  }) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-control="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, wrap, className }))}
      onClick={pending ? ignorePress : onClick}
      {...props}
      aria-busy={pending || undefined}
    >
      {pending ? <ButtonPendingSpinner /> : null}
      {children}
    </ButtonPrimitive>
  );
};

export { Button, buttonVariants };

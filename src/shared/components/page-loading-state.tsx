import { PageBand } from "@/shared/components/page-band";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

type PageLoadingStateProps = {
  /*
   * Opens on the page band (a whole page), or not, for a part of a page
   * whose head stays (a Play's section under the Play's own band).
   */
  band?: boolean;
  className?: string;
  label?: string;
};

/*
 * The shell stays while a page loads: the band every page opens on, so the
 * top bar never sits on bare ground, then one spinner in the content region,
 * in the progress blue (the red is the bar and actions).
 * A page changes at once to this, and the spinner shows only if the wait
 * is long enough to notice (`appear-late`), so a page read in milliseconds
 * never flashes it.
 */
export const PageLoadingState = ({
  band = true,
  className,
  label = "Loading",
}: PageLoadingStateProps) => {
  return (
    <>
      {band ? (
        <PageBand>
          {/*
           * Room for a list page's head (a title and its line, as on Plays,
           * the Codex and Collection), drawn unseen in the same type, so the
           * band carries from a list to its loading state at the same height.
           */}
          <div aria-hidden className="invisible pt-4 sm:pt-6">
            <p className="title-page">{"\u00a0"}</p>
            <p className="copy-body mt-1.5">{"\u00a0"}</p>
          </div>
        </PageBand>
      ) : null}
      <div
        aria-busy
        className={cn(
          "flex min-h-60 flex-1 items-center justify-center",
          className,
        )}
      >
        {/*
         * The late appearance sits on a wrapper: on the spinner itself it
         * would replace the spin, and the mark would stand still.
         */}
        <span className="appear-late">
          <Spinner aria-label={label} className="text-progress size-7" />
        </span>
      </div>
    </>
  );
};

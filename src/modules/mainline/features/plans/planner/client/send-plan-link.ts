import { toast } from "sonner";

/* Whether this browser has its own share sheet, as phones do. */
export const canShareNatively = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

/* Puts a Plan's link on the clipboard and says so. */
export const copyPlanLink = async (link: string) => {
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied");
  } catch {
    toast.error("Your browser didn't allow copying. Select the link instead.");
  }
};

/*
 * A Plan's link to the phone's own share sheet; copying is the fallback
 * where the browser has none or it fails.
 */
export const sendPlanLink = async (link: string) => {
  if (!canShareNatively()) {
    await copyPlanLink(link);
    return;
  }

  try {
    await navigator.share({ title: "Voydex Plan", url: link });
  } catch (shareError) {
    /* Closing the share sheet is not a failure. */
    if (
      shareError instanceof DOMException &&
      shareError.name === "AbortError"
    ) {
      return;
    }

    await copyPlanLink(link);
  }
};

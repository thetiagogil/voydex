import { glideOnLinkClick } from "@/shared/utils/glide";

/*
 * Next.js runs this file once in the browser, on every page, before the page
 * is live. Links to a place on the same page glide there. It listens as the
 * click comes down, so it is ahead of the link's own page change.
 */
document.addEventListener("click", glideOnLinkClick, true);

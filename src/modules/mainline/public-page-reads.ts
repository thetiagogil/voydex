import { collectionPageRead } from "@/modules/mainline/features/collection/client/collection-page-query";
import { homePageRead } from "@/modules/mainline/features/home/client/home-page-query";
import { libraryPageRead } from "@/modules/mainline/features/library/client/library-page-query";
import { myPlansPageRead } from "@/modules/mainline/features/plans/my-plans/client/my-plans-query";
import { plannerPageRead } from "@/modules/mainline/features/plans/planner/client/planner-page-query";
import { playsPageRead } from "@/modules/mainline/features/plays/browse/client/plays-page-local-query";
import { playPageReads } from "@/modules/mainline/features/plays/hub/client/play-page-reads";
import { statsPageRead } from "@/modules/mainline/features/stats/client/stats-page-query";
import type { LocalDb } from "@/platform/local-db/local-db";
import {
  preparePageReads,
  type PageReadPlan,
} from "@/platform/local-db/local-db-context";
import {
  currentPageReadRevision,
  preparePageRead,
  waitForAwaitedPageReads,
} from "@/platform/local-db/page-reads";

/*
 * Mainline's public entry for getting its pages ready (the device gate is a
 * global feature that can't import a module; its route passes this in).
 * The pages the bar leads to, in the order they are most likely opened:
 * each is read ahead and kept, so switching tabs rarely waits on the device.
 */
const homeRead = homePageRead(null);
const playsRead = playsPageRead("active");

const otherTabReads: readonly PageReadPlan<unknown>[] = [
  plannerPageRead({ planId: null, versionGroupSlug: null }),
  statsPageRead,
  myPlansPageRead,
  collectionPageRead,
];

/*
 * The other tabs, then the Play the Continue card opens (its head and
 * Overview), then the Library, a menu away, so opening any of them rarely
 * waits.
 */
const prepareBehindFirstPage = async (
  db: LocalDb,
  journeyPlayId: string | null,
  homeRevision: number,
) => {
  await preparePageReads(db, otherTabReads);

  /* The data changed since Home read: the next round reads its Play anew. */
  if (journeyPlayId && currentPageReadRevision() === homeRevision) {
    const reads = playPageReads(journeyPlayId);

    await preparePageReads(db, [reads.shell, reads.overview]);
  }

  await preparePageReads(db, [libraryPageRead]);
};

/*
 * Gets the page the app opens on ready and settles then, so the start
 * screen gives way to it: Home from 768px, the Plays tab on a phone, whose
 * You reads Home's profile too. Both are read, so neither width waits on a
 * second screen. The other tabs get ready behind them. A tab opened before
 * its turn reads its own page then, ahead of the ones still to come, and
 * one already waiting on the device (a Play opened directly, or the page a
 * save changed) goes first.
 */
export const prepareMainlineTabs = async (db: LocalDb) => {
  await waitForAwaitedPageReads();

  const at = currentPageReadRevision();
  const [home] = await Promise.all([
    preparePageRead(db, homeRead.key, homeRead.read),
    preparePageReads(db, [playsRead]),
  ]);

  void prepareBehindFirstPage(db, home?.data.journey?.play_id ?? null, at);
};

/*
 * A Play's head and Overview, read ahead of opening it (a press on its card
 * has started), each kept the way a page you left is. Side by side: the
 * Play opens within a moment, and waits on both.
 */
export const readPlayAhead = (db: LocalDb, playId: string) => {
  const { overview, shell } = playPageReads(playId);

  void preparePageReads(db, [shell]);
  void preparePageReads(db, [overview]);
};

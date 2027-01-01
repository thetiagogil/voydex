import type { Page } from "@playwright/test";

type DeviceQueries = {
  /* Queries wait from the moment the next save is made until `release`. */
  holdAfterSave: () => void;
  /* The next query that names `sqlPart` is refused by the database. */
  refuse: (sqlPart: string) => void;
  release: () => void;
};

/*
 * Stands between the page and its database worker, so a test can make the
 * device slow to read or refuse a save at the moment it needs. Call it
 * before the page opens.
 */
export const watchDeviceQueries = (page: Page) =>
  page.addInitScript(() => {
    const send = Worker.prototype.postMessage;
    const held: (() => void)[] = [];
    let holding = false;
    let refused: string | null = null;

    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      const pass = () => Reflect.apply(send, this, args);
      const query = args[0] as { sql?: string; type?: string } | undefined;

      if (query?.type !== "voydex-query") return pass();

      if (refused && query.sql?.includes(refused)) {
        refused = null;
        args[0] = { ...query, params: [], sql: "SELECT 1 / 0" };
      }

      if (holding) held.push(pass);
      else pass();
    };

    const queries: DeviceQueries = {
      holdAfterSave: () =>
        new MutationObserver((_, observer) => {
          observer.disconnect();
          holding = true;
        }).observe(document.documentElement, {
          attributeFilter: ["data-saves-started"],
        }),
      refuse: (sqlPart) => {
        refused = sqlPart;
      },
      release: () => {
        holding = false;
        for (const pass of held.splice(0)) pass();
      },
    };

    Object.assign(window, { deviceQueries: queries });
  });

/* Every query from the next save on waits, so the page can't read it yet. */
export const holdQueriesAfterSave = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as { deviceQueries: DeviceQueries }
    ).deviceQueries.holdAfterSave(),
  );

export const releaseQueries = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as { deviceQueries: DeviceQueries }
    ).deviceQueries.release(),
  );

export const refuseQuery = (page: Page, sqlPart: string) =>
  page.evaluate(
    (part) =>
      (
        window as unknown as { deviceQueries: DeviceQueries }
      ).deviceQueries.refuse(part),
    sqlPart,
  );

/*
 * Tells when what a look finds has stayed the same for `wait` ms: a page
 * that is still loading keeps changing what is on it. Call it with each
 * look and the time. It answers null until then.
 */
export const createSettle = <T>(wait: number, keyOf: (found: T) => string) => {
  let key: string | null = null;
  let since = 0;

  return (found: T | null, now: number) => {
    const next = found === null ? null : keyOf(found);

    if (next !== key) {
      key = next;
      since = now;
    }

    return found !== null && now - since >= wait ? found : null;
  };
};

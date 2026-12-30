/*
 * Whether two values hold the same data, however they were made: rows read
 * twice from a database are equal though never the same object. For plain
 * data (primitives, arrays, plain objects, dates, maps and sets of
 * primitives); anything else counts as the same only when it is one object.
 */
export const isSameData = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;

  if (
    typeof a !== "object" ||
    typeof b !== "object" ||
    a === null ||
    b === null
  ) {
    return false;
  }

  const kind = Object.getPrototypeOf(a) as unknown;

  if (kind !== Object.getPrototypeOf(b)) return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length && a.every((item, at) => isSameData(item, b[at]))
    );
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  if (a instanceof Map && b instanceof Map) {
    return (
      a.size === b.size &&
      [...a].every(
        ([key, value]) => b.has(key) && isSameData(value, b.get(key)),
      )
    );
  }

  if (a instanceof Set && b instanceof Set) {
    return a.size === b.size && [...a].every((value) => b.has(value));
  }

  if (kind !== Object.prototype && kind !== null) return false;

  const one = a as Record<string, unknown>;
  const other = b as Record<string, unknown>;
  const keys = Object.keys(one);

  return (
    keys.length === Object.keys(other).length &&
    keys.every((key) => key in other && isSameData(one[key], other[key]))
  );
};

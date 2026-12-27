import { toSearchText } from "@/shared/utils/search-text";

/*
 * Finding names as you type them. A name and what you typed are both read
 * the same plain way (`toSearchText`, with marks dropped and every other
 * sign a gap), so "farfetchd" finds "Farfetch'd", "ho oh" finds "Ho-Oh" and
 * "mr mime" finds "Mr. Mime". Every word you typed has to be in the name;
 * a hit says how good it is and which of the name's letters to mark.
 */

/* A name made ready once, to be matched against many searches. */
export type SearchText = {
  /* The plain reading: lower case, no accents, single gaps. */
  folded: string;
  /* Where each letter of `folded` sits in `text`. */
  map: readonly number[];
  text: string;
};

/* What was typed, read the same way, as its words. */
export type SearchQuery = {
  folded: string;
  words: readonly string[];
};

/* Letters of the name to mark, from `start` up to `end`. */
export type SearchRange = readonly [start: number, end: number];

/*
 * How well a name answers: 0 it is the name, 1 the name starts with it,
 * 2 every word starts one of the name's words, 3 a word sits inside one.
 */
export type SearchGrade = 0 | 1 | 2 | 3;

export type SearchHit = {
  grade: SearchGrade;
  ranges: readonly SearchRange[];
};

/* Signs that vanish (Farfetch'd, Mr. Mime) instead of making a gap. */
const droppedSigns = /['’‘.]/u;
const letterOrDigit = /[\p{L}\p{N}]/u;

/* A word inside a name's word needs this many letters, or it finds half the list. */
const INNER_WORD_MIN_LENGTH = 3;

export const prepareSearchText = (text: string): SearchText => {
  let folded = "";
  const map: number[] = [];
  let index = 0;

  for (const sign of text) {
    const at = index;

    index += sign.length;

    if (droppedSigns.test(sign)) continue;

    const plain = toSearchText(sign);

    if (letterOrDigit.test(plain)) {
      for (const letter of plain) {
        if (!letterOrDigit.test(letter)) continue;

        folded += letter;
        map.push(at);
      }
    } else if (folded && !folded.endsWith(" ")) {
      folded += " ";
      map.push(at);
    }
  }

  if (folded.endsWith(" ")) {
    folded = folded.slice(0, -1);
    map.pop();
  }

  return { folded, map, text };
};

export const prepareSearchQuery = (query: string): SearchQuery => {
  const { folded } = prepareSearchText(query);

  return { folded, words: folded ? folded.split(" ") : [] };
};

const isWordStart = (folded: string, at: number) =>
  at === 0 || folded[at - 1] === " ";

/* Where the letters `from` up to `to` of the plain reading sit in the name. */
const toRange = (text: SearchText, from: number, to: number): SearchRange => {
  const last = text.map[to - 1] ?? 0;
  const sign = text.text.codePointAt(last) ?? 0;

  return [text.map[from] ?? 0, last + (sign > 0xffff ? 2 : 1)];
};

/*
 * One typed word in a name: at the start of one of its words when it can
 * be, else inside one (from three letters). Null when it isn't there.
 */
export const findSearchWord = (
  text: SearchText,
  word: string,
): { atWordStart: boolean; range: SearchRange } | null => {
  if (!word) return null;

  let inner = -1;

  for (
    let at = text.folded.indexOf(word);
    at >= 0;
    at = text.folded.indexOf(word, at + 1)
  ) {
    if (isWordStart(text.folded, at)) {
      return { atWordStart: true, range: toRange(text, at, at + word.length) };
    }

    if (inner < 0) inner = at;
  }

  return inner >= 0 && word.length >= INNER_WORD_MIN_LENGTH
    ? { atWordStart: false, range: toRange(text, inner, inner + word.length) }
    : null;
};

/* Ranges in reading order, with ones that touch or overlap joined. */
export const joinSearchRanges = (
  ranges: readonly SearchRange[],
): SearchRange[] => {
  const joined: [number, number][] = [];

  for (const [start, end] of ranges.toSorted((a, b) => a[0] - b[0])) {
    const last = joined.at(-1);

    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      joined.push([start, end]);
    }
  }

  return joined;
};

/* How a name answers everything typed. Null unless every word is in it. */
export const matchSearchText = (
  text: SearchText,
  query: SearchQuery,
): SearchHit | null => {
  if (!query.words.length) return null;

  if (text.folded.startsWith(query.folded)) {
    return {
      grade: text.folded.length === query.folded.length ? 0 : 1,
      ranges: [toRange(text, 0, query.folded.length)],
    };
  }

  const ranges: SearchRange[] = [];
  let grade: SearchGrade = 2;

  for (const word of query.words) {
    const found = findSearchWord(text, word);

    if (!found) return null;
    if (!found.atWordStart) grade = 3;

    ranges.push(found.range);
  }

  return { grade, ranges: joinSearchRanges(ranges) };
};

/* How many slips a search of this length may hold and still find a name. */
const getAllowedSlips = (length: number) =>
  length < 4 ? 0 : length < 8 ? 1 : 2;

/*
 * Slips between two words: a wrong, missing or extra letter, or two letters
 * swapped, each counts one. Stops counting past `limit`.
 */
const countSlips = (left: string, right: string, limit: number) => {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;

  let beforeLast: number[] = [];
  let last = Array.from({ length: right.length + 1 }, (_, column) => column);

  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    let best = row;

    for (let column = 1; column <= right.length; column += 1) {
      const same = left[row - 1] === right[column - 1];
      let slips = Math.min(
        (last[column] ?? 0) + 1,
        (current[column - 1] ?? 0) + 1,
        (last[column - 1] ?? 0) + (same ? 0 : 1),
      );

      if (
        row > 1 &&
        column > 1 &&
        left[row - 1] === right[column - 2] &&
        left[row - 2] === right[column - 1]
      ) {
        slips = Math.min(slips, (beforeLast[column - 2] ?? 0) + 1);
      }

      current.push(slips);
      best = Math.min(best, slips);
    }

    if (best > limit) return limit + 1;

    beforeLast = last;
    last = current;
  }

  return last[right.length] ?? limit + 1;
};

/*
 * How close a misspelt search is to a name: the fewest slips against the
 * whole name, its start, or one of its words ("charzard" is one slip from
 * "Charizard"). Null when it is further than a search of its length may be
 * (none under four letters, one under eight, two from there), or when the
 * first letters differ, which is rarely a slip.
 */
export const getSearchSlips = (
  text: SearchText,
  query: SearchQuery,
): number | null => {
  const typed = query.folded;
  const limit = getAllowedSlips(typed.length);

  if (!limit) return null;

  const { folded } = text;
  const candidates = new Set([folded, ...folded.split(" ")]);

  for (let extra = -1; extra <= 1; extra += 1) {
    candidates.add(folded.slice(0, typed.length + extra));
  }

  let best = limit + 1;

  for (const candidate of candidates) {
    if (candidate[0] !== typed[0]) continue;

    best = Math.min(best, countSlips(typed, candidate, limit));
  }

  return best <= limit ? best : null;
};

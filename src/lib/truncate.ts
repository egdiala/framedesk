const EXTENSION = /\.[a-z0-9]{2,5}$/i;
/** Stem characters kept beside the extension when there's no word boundary to cut at. */
const STEM_TAIL = 8;
/** How far back from the extension to look for a boundary, so "_FINAL_v12" stays whole. */
const MAX_STEM_TAIL = 12;

/**
 * Splits a file name for middle truncation: the head may ellipsize, the tail never does, so
 * "Final_quarterly…reviewed.pdf" keeps its extension. Returns null for anything that isn't a
 * file name (headlines truncate at the end) or is too short to need splitting.
 */
export function splitForMiddleTruncation(text: string): { head: string; tail: string } | null {
  const ext = EXTENSION.exec(text)?.[0];
  if (!ext) return null;
  const stem = text.slice(0, -ext.length);
  if (stem.length <= STEM_TAIL) return null;
  // Cut at the earliest boundary within reach: a space stays with the head, "_" "-" "." start the tail.
  const window = stem.slice(-MAX_STEM_TAIL);
  const boundary = window.search(/[\s_.-]/);
  let cut = boundary >= 0 && stem.length > MAX_STEM_TAIL ? stem.length - window.length + boundary : stem.length - STEM_TAIL;
  if (/\s/.test(stem[cut] ?? "")) cut += 1;
  return { head: stem.slice(0, cut), tail: stem.slice(cut) + ext };
}

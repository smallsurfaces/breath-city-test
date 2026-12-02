/**
 * advice-display.ts — how a city's advice item is shown (v2, Jack's review of 2026-12-02).
 *
 * Purpose
 *   City advice is never reworded, and the data files keep it exactly as published. Two display-only
 *   tidy-ups are applied wherever advice is shown (the advice level selector and the advice block in
 *   the station detail / area detail):
 *     1. IBOCA's dangling footnote markers "(a)" to "(d)" are stripped (the feed does not define
 *        them, so they read as noise).
 *     2. An item that does not end in terminal punctuation (. ! ?) gets a full stop, so every item
 *        ends the same way, in every city.
 *     3. The first letter is capitalised (Brussels' "levels 1 to 5 ..." item; bug-tester pre-share
 *        bug 2), so every item reads as a sentence.
 *   Markers are stripped first, so "air quality (c)" becomes "air quality." and not "air quality (c).".
 *
 * Key exports: adviceDisplayText
 * External dependencies: none.
 */

/** IBOCA's footnote markers "(a)" to "(d)", with the space before them, if any. */
const FOOTNOTE_MARKER = /\s?\([a-d]\)/g

/** Terminal punctuation an item may already end with. */
const TERMINAL_PUNCTUATION = /[.!?]$/

/**
 * An advice item's text as displayed: footnote markers stripped, first letter capitalised, then a
 * full stop if missing. Pure.
 */
export function adviceDisplayText(text: string): string {
  const stripped = text.replace(FOOTNOTE_MARKER, '').trim()
  if (stripped.length === 0) return stripped
  const capitalised = `${stripped.charAt(0).toUpperCase()}${stripped.slice(1)}`
  if (TERMINAL_PUNCTUATION.test(capitalised)) return capitalised
  return `${capitalised}.`
}

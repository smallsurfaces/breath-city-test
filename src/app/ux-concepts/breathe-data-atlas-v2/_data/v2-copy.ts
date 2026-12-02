/**
 * v2-copy.ts — the new user-facing strings for Breathe Data Atlas v2 (BP feedback for the 8 Dec
 * call, SPEC 2026-12-02, sections 7a and 8). The framing line (section 2) lives in cover-copy.ts
 * with the rest of the cover copy.
 *
 * Purpose
 *   One place for every string v2 adds, so copy can be edited without touching components. All
 *   strings here are the ux-writer's final wording (2026-12-02). City advice itself is never
 *   reworded and never lives here: it comes from each city's data file, exactly as published.
 *
 * Honesty
 *   The lines say only what the data shows: which pollutants an index is based on (the city's
 *   `indexPollutants`), and that each level has its own advice. No claim about outcomes.
 *
 * Key exports: adviceSectionHeading, adviceOpeningLine, pollutantAdvicePointer,
 *   pollutantAdviceLinkLabel, mergedBandLabel, GENERAL_POPULATION_LABEL
 * External dependencies: ./city-sensors (PollutantId type).
 */

import type { PollutantId } from './city-sensors'

/** Section 8 heading: "How Bogotá uses its data to inform residents". Pure. */
export function adviceSectionHeading(cityName: string): string {
  return `How ${cityName} uses its data to inform residents`
}

/**
 * How a pollutant is named in the section 8 opening line. The ux-writer pass spells out HC (ISPU)
 * as "hydrocarbons (HC)" in this line only; every other pollutant keeps its notation. Pure.
 */
function openingLineName(pollutant: PollutantId): string {
  return pollutant === 'HC' ? 'hydrocarbons (HC)' : pollutant
}

/** "A, B and C" from a list of names. Pure. */
function listInWords(names: string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/**
 * Section 8 opening line, built from the city's `indexPollutants` in that order:
 * "IBOCA is based on PM2.5, PM10, O₃, NO₂, SO₂ and CO." Pure.
 */
export function adviceOpeningLine(indexName: string, pollutants: PollutantId[]): string {
  return `${indexName} is based on ${listInWords(pollutants.map(openingLineName))}.`
}

/**
 * The pollutant pop-up's pointer line (section 7a), shown only when the pollutant is in the city's
 * index: "Each PM2.5 reading has a level on IBOCA, and each level has its own advice." Iteration 2
 * (spec 8a): "Each" replaces "A", avoiding "a NO₂" / "a O₃". Pure.
 */
export function pollutantAdvicePointer(pollutant: PollutantId, indexName: string): string {
  return `Each ${pollutant} reading has a level on ${indexName}, and each level has its own advice.`
}

/** The pointer's link label (section 7a): "See IBOCA’s advice for each level" (curly apostrophe). Pure. */
export function pollutantAdviceLinkLabel(indexName: string): string {
  return `See ${indexName}’s advice for each level`
}

/** The advice group row for a level's general items (`group: null`), spec 8a. */
export const GENERAL_POPULATION_LABEL = 'General population'

/**
 * The label of a band tile that covers several consecutive bands with identical advice (section 8,
 * Brussels BelAQI): "Excellent to Moderate", from the index's own level names. Pure.
 */
export function mergedBandLabel(firstLevelName: string, lastLevelName: string): string {
  return `${firstLevelName} to ${lastLevelName}`
}

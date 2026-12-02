/**
 * breathe-data-atlas-v2-chrome.config.ts — site-nav configuration and routes for the Breathe Data
 * Atlas concept.
 *
 * Purpose
 *   Copied from breathe-atlas/breathe-atlas-chrome.config.ts on 2026-10-25 and repointed (spec
 *   section 1). The original is never edited. Breathe Data Atlas keeps the Atlas's deliberately
 *   minimal nav (the BC logo and the "Prototype with sample data" notice), so it does not mount the
 *   shared BcHeader. The nav data follows the canonical concept chrome-config convention
 *   (concept-prototyping skill section 7): co-located at the concept folder root, typed with the
 *   shared `BcChromeConfig`.
 *
 *   `nav` is EMPTY, as in the Atlas: the shared type requires the field.
 *
 *   Also the single source for the concept's routes: the cover and the city pages. Only Bogotá has
 *   a city page in this pass (spec section 1); `CITY_PAGE_SLUGS` lists the slugs that have one, so
 *   the cards, the carousel and the ending can never link to a page that does not exist.
 *
 *   v2 (2026-12-02): copied from breathe-data-atlas/ for the BP feedback round (8 Dec call); the
 *   route and chrome export are repointed to v2. v1 is never edited.
 *
 * Key exports: BREATHE_DATA_ATLAS_ROUTE, BREATHE_DATA_ATLAS_V2_CHROME, CITY_PAGE_SLUGS, cityPageHref,
 *   hasCityPage
 * External dependencies: @/components/concept (BcChromeConfig type).
 */

import type { BcChromeConfig } from '@/components/concept'

/** The concept's canonical route (the landing page globe cover). */
export const BREATHE_DATA_ATLAS_ROUTE = '/ux-concepts/breathe-data-atlas-v2'

/**
 * The city slugs that have a city page: Bogotá (spec section 1), then Jakarta, Brussels, Sofia and
 * Milan (SPEC ADDENDUM, 2026-10-25). The other nine cities stay unlinked.
 */
export const CITY_PAGE_SLUGS: readonly string[] = ['bogota', 'brussels', 'jakarta', 'milan', 'sofia']

/**
 * The city page that follows `slug` in "Next city": the built cities in carousel order (alphabetical,
 * as the cover browser lists them), wrapping round (SPEC ADDENDUM, Entry page).
 */
export function nextCityPageSlug(slug: string, alphabetical: readonly string[]): string {
  const built = alphabetical.filter((entry) => CITY_PAGE_SLUGS.includes(entry))
  const position = built.indexOf(slug)
  if (position < 0) throw new Error(`Breathe Data Atlas: ${slug} has no city page`)
  return built[(position + 1) % built.length]
}

/** True when the city has a city page in this pass. */
export function hasCityPage(slug: string): boolean {
  return CITY_PAGE_SLUGS.includes(slug)
}

/** Route of a city's page, from the city's slug. */
export function cityPageHref(slug: string): string {
  return `${BREATHE_DATA_ATLAS_ROUTE}/${slug}`
}

/** Nav config: the logo links home to the cover, and there are no nav items. */
export const BREATHE_DATA_ATLAS_V2_CHROME: BcChromeConfig = {
  logoHref: BREATHE_DATA_ATLAS_ROUTE,
  nav: [],
}

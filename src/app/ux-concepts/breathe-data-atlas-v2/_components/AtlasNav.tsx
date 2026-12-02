/**
 * AtlasNav.tsx — the Breathe Atlas site nav (brief 4.1).
 *
 * Purpose
 *   A minimal site nav for the landing page and the chapters: the BC logo and a small "Prototype
 *   with sample data" notice. Nothing else. Rendered below the standard PrototypeHeader tooling
 *   bar, which owns back-to-hub and comments.
 *
 *   The "All cities" nav item was REMOVED on 2026-09-17 (Jack, brief 4.1). The cover browser is
 *   reached by scrolling the landing page, and from the "All cities" button at the end of every
 *   chapter (ChapterEnding, which still mounts AllCitiesPanel with the chapter's city highlighted
 *   and returns focus to that button on close). So the nav no longer needs the current city, and no
 *   longer renders `BREATHE_DATA_ATLAS_V2_CHROME.nav`, which is now empty.
 *
 *   With no panel trigger left in the nav, this is a plain server component with no client part.
 *
 *   The logo is the same mark the shared BcChrome header draws (a round "BC" badge beside the
 *   "Breathe Cities" name, badge only on small screens). There is no image asset for it in the
 *   repo; BcChrome draws it in markup, so this nav draws the same markup. It is rendered in neutral
 *   foreground tones instead of brand blue because this concept is a grey wireframe with no
 *   decorative colour (brief section 2).
 *
 *   The notice covers the illustrative data and tiers across the whole prototype (brief sections 3
 *   and 7).
 *
 * Iteration 4 / phase 2 (round 3 decisions G, H and L)
 *   - G: on a city page the city name sits in the nav: "BC Breathe Cities / Bogotá", a separator,
 *     the city name a touch lighter than "Breathe Cities". It is the page's ONE h1 (the large title
 *     under the nav is gone, so the map moves up). On a phone the "Breathe Cities" word is hidden as
 *     before, so it reads "BC / Bogotá".
 *   - H: the "Prototype with sample data" pill is gone from the nav; the notice now ends the hub's
 *     wireframe line (the layout passes PrototypeHeader's `disclaimer`).
 *   - L: on the entry page, BC's mission line "Helping cities to clean the air we breathe" sits in
 *     the nav as a small secondary line right of the logo; at phone width it wraps under the logo in
 *     small text, never truncated.
 *
 * v2 (SPEC 2026-12-02 section 3, BP: "Breathe [City]")
 *   On a city page the h1 reads "Breathe Bogotá": no "Cities /", no separator, and the "Breathe
 *   Cities" word beside the mark is not shown (the mark still links to the cover). Below 360px the
 *   "Breathe" word is visually hidden, leaving the city name after the mark. The entry page keeps
 *   "Breathe Cities". Decision G above describes v1.
 *
 * Styling
 *   Bridged shadcn semantics only (text-foreground, border-border, bg-background, bg-foreground).
 *   No hex. Nav targets are at least 56px tall (frontend-standards R8).
 *
 * Key exports: AtlasNav (named)
 * External dependencies: next/link, ../breathe-data-atlas-v2-chrome.config.
 */

import Link from 'next/link'
import { BREATHE_DATA_ATLAS_V2_CHROME } from '../breathe-data-atlas-v2-chrome.config'
import { BC_MISSION_LINE } from '../_data/cities'

/** Props for AtlasNav. */
type AtlasNavProps = {
  /** The city page's city, shown as the page's h1 after the logo (decision G); null on the entry page. */
  cityName: string | null
  /** Id for the city h1, so the page's article can be labelled by it; ignored without a city. */
  titleId: string
}

/** The site nav row. Server component. */
export function AtlasNav({ cityName, titleId }: AtlasNavProps) {
  return (
    <nav aria-label="Breathe Data Atlas" className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4">
        {/* Logo: the BcChrome mark, in neutral tones. Links to the cover. */}
        <Link
          href={BREATHE_DATA_ATLAS_V2_CHROME.logoHref}
          aria-label="Breathe Cities, back to the cover"
          className="flex min-h-14 items-center gap-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background"
          >
            BC
          </span>
          {/* v2 (spec section 3): the "Breathe Cities" word shows on the global page only. A city
              page reads "Breathe Bogota" in the h1 instead, so the word would repeat "Breathe". */}
          {cityName === null ? (
            <span className="hidden text-base font-bold tracking-tight text-foreground sm:inline">
              Breathe Cities
            </span>
          ) : null}
        </Link>

        {cityName !== null ? (
          // v2 (spec section 3, BP: "Breathe [City]"): the page's one h1 reads "Breathe Bogotá",
          // with no "Cities /" and no separator. It fits at 390px for every built city; on a
          // narrower screen "Breathe" is hidden visually (kept for screen readers), leaving the
          // city name alone after the mark. Bug-tester pre-share bug 1: "Breathe Brussels", the longest,
          // fits at 320px, so "Breathe" now shows at every width (no below-360px hiding).
          <h1 id={titleId} className="flex min-h-14 items-center whitespace-nowrap text-base font-bold tracking-tight text-foreground" data-nav-city="">
            <span>Breathe&nbsp;</span>
            {cityName}
          </h1>
        ) : (
          // Decision L: BC's mission line, small and secondary; wraps under the logo on a phone.
          <p className="w-full pb-2 text-xs leading-snug text-foreground/70 sm:w-auto sm:pb-0 sm:text-sm" data-nav-mission="">
            {BC_MISSION_LINE}
          </p>
        )}
      </div>
    </nav>
  )
}

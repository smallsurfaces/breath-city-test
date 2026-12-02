/**
 * AdviceSection.tsx — "How [City] uses its data to inform residents" (v2, SPEC 2026-12-02 section
 * 8; BP feedback: guidance on the main page).
 *
 * Purpose
 *   The third part of the city page's four-part frame (map, what the network measures, how the data
 *   informs residents, Breathe Cities in [City]). Only for a city with an index and advice (Bogotá,
 *   Jakarta, Brussels); Sofia and Milan get no section (their platform links already sit under Go
 *   further, so a second list would repeat them).
 *     - Heading, then the opening line "[Index] is based on [pollutants].", built from the city's
 *       `indexPollutants` in that order, with the index "i" (the index links) beside it.
 *     - One band tile per DISTINCT piece of advice. Top of the tile: a strip in the band colour, then
 *       the band name in the existing BandChip (text contrast is safe on light colours). Body: the
 *       city's items for that band, exactly as in the data, via BandItems (general items, then group
 *       items under their group name).
 *     - Consecutive bands with identical advice merge into one tile (Brussels BelAQI: bands 1 to 5,
 *       6 to 10). Its strip shows every band colour it covers; its label is "[first] to [last]" from
 *       the index's own level names. Merging compares the advice data, never the city name.
 *   Layout: one row on desktop (lg), best band left; two columns on tablet; stacked full width on a
 *   phone, best band first.
 *
 * Merged-tile label (developer's interpretation): BandChip fills with ONE level colour, which would
 *   misstate a tile covering five levels, so the merged label is a neutral pill of the same shape;
 *   the strip above it carries the colours.
 *
 * Scroll target: the pollutant pop-up's "See [Index]'s advice for each level" link closes the pop-up
 *   and scrolls here (ADVICE_SECTION_ID). The section takes focus (tabIndex -1) so keyboard and
 *   screen reader users land on it too.
 *
 * Key exports: AdviceSection, ADVICE_SECTION_ID, adviceTilesFor, hasAdviceSection (named)
 * External dependencies: @/components/concept (ConceptSectionHeader), ./city-ui (BandChip,
 *   BandItems), ../chapter/CreditInfo, ../chapter/ChapterLink, ../../_data/indexes,
 *   ../../_data/v2-copy, ../../_data/city-page (types).
 */

import { ConceptSectionHeader } from '@/components/concept'
import { BandChip, BandItems } from './city-ui'
import { CreditInfo } from '../chapter/CreditInfo'
import { OutboundLink } from '../chapter/ChapterLink'
import { levelDisplayName } from '../../_data/indexes'
import type { CityAirQualityIndex, IndexLevel } from '../../_data/indexes'
import type { CityPage } from '../../_data/city-page'
import { adviceOpeningLine, adviceSectionHeading, mergedBandLabel } from '../../_data/v2-copy'

/** Id of the section, the pollutant pop-up link's scroll target. */
export const ADVICE_SECTION_ID = 'bda-advice'

/** One band tile: the consecutive levels that share one piece of advice, best first. */
export type AdviceTile = {
  levels: IndexLevel[]
}

/** A stable key for a band's advice, so identical advice compares equal. Pure. */
function adviceKey(city: CityPage, band: number): string {
  return JSON.stringify((city.advice[band] ?? []).map((item) => [item.text, item.group]))
}

/**
 * The band tiles for a city's index: walk the levels best to worst and merge each level into the
 * previous tile when its advice is identical to that tile's. Pure.
 */
export function adviceTilesFor(city: CityPage, index: CityAirQualityIndex): AdviceTile[] {
  const tiles: AdviceTile[] = []
  let previousKey: string | null = null
  for (const level of index.levels) {
    const key = adviceKey(city, level.order)
    const last = tiles[tiles.length - 1]
    if (last !== undefined && key === previousKey) {
      last.levels.push(level)
    } else {
      tiles.push({ levels: [level] })
    }
    previousKey = key
  }
  return tiles
}

/**
 * True when the city gets the advice section: it has an index and advice for at least one of its
 * levels (Bogotá, Jakarta, Brussels; not Sofia or Milan). Data-driven, never by city name. Pure.
 */
export function hasAdviceSection(city: CityPage): boolean {
  const index = city.index
  if (index === null) return false
  return index.levels.some((level) => (city.advice[level.order] ?? []).length > 0)
}

/** Props for AdviceTileView. */
type AdviceTileViewProps = {
  city: CityPage
  index: CityAirQualityIndex
  tile: AdviceTile
}

/** One band tile: the colour strip, the band label, then the city's advice for it. */
function AdviceTileView({ city, index, tile }: AdviceTileViewProps) {
  const first = tile.levels[0]
  const last = tile.levels[tile.levels.length - 1]
  const merged = tile.levels.length > 1
  return (
    <li
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
      data-advice-tile={tile.levels.map((level) => level.order).join('-')}
    >
      {/* The strip: the band colour, or every colour the merged tile covers, best first. */}
      <div aria-hidden="true" className="flex h-2.5 shrink-0">
        {tile.levels.map((level) => (
          <span key={level.order} className="flex-1" style={{ backgroundColor: level.hex }} />
        ))}
      </div>
      <div className="flex-1 p-4">
        {merged ? (
          <span
            className="inline-flex items-center whitespace-nowrap rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold leading-tight text-foreground"
            data-band-capsule={`${first.order}-${last.order}`}
          >
            {mergedBandLabel(levelDisplayName(first), levelDisplayName(last))}
          </span>
        ) : (
          <BandChip index={index} band={first.order} pollutant={null} stale={false} />
        )}
        {/* The city's items, never reworded. Merged levels share identical items, so the first
            level's items stand for them all. */}
        <BandItems city={city} band={first.order} />
      </div>
    </li>
  )
}

/** Props for AdviceSection. */
type AdviceSectionProps = {
  city: CityPage
}

/** The advice section. Server component; renders nothing for a city without an index or advice. */
export function AdviceSection({ city }: AdviceSectionProps) {
  const index = city.index
  if (index === null || !hasAdviceSection(city)) return null
  const tiles = adviceTilesFor(city, index)
  return (
    <section
      id={ADVICE_SECTION_ID}
      tabIndex={-1}
      aria-label={adviceSectionHeading(city.name)}
      className="mx-auto max-w-6xl scroll-mt-20 px-4 outline-none"
      data-advice-section=""
    >
      <ConceptSectionHeader heading={adviceSectionHeading(city.name)} className="mb-3" />
      <div className="mb-6 flex items-center gap-2">
        <p className="text-base text-foreground/85" data-advice-opening="">
          {adviceOpeningLine(index.name, city.indexPollutants)}
        </p>
        {city.indexLinks.length > 0 && (
          <CreditInfo label={`About ${index.name}`} align="start" className="" inDialog={false}>
            <ul className="space-y-1" data-index-links="">
              {city.indexLinks.map((link) => (
                <li key={link.url}>
                  <OutboundLink href={link.url} className="-my-3 text-sm font-semibold text-foreground underline">
                    {link.label}
                  </OutboundLink>
                </li>
              ))}
            </ul>
          </CreditInfo>
        )}
      </div>
      {/* Phone: stacked, best band first. Tablet: two columns. Desktop: one row, best band left. */}
      <ol
        className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr"
        data-advice-tiles={tiles.length}
      >
        {tiles.map((tile) => (
          <AdviceTileView key={tile.levels[0].order} city={city} index={index} tile={tile} />
        ))}
      </ol>
    </section>
  )
}

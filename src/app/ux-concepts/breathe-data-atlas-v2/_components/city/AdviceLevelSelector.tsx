/**
 * AdviceLevelSelector.tsx — the level selector in "How [City] uses its data to inform residents"
 * (v2 iteration 2, SPEC 2026-12-02 section 8a; supersedes the band tiles of section 8).
 *
 * Purpose
 *   The band tiles showed too much at once (Jakarta: up to eight groups per level). Instead:
 *     - The city's scale as a full-width segmented bar. One segment per distinct piece of advice
 *       (`adviceTilesFor`): Bogotá and Jakarta one per band; Brussels two, each showing its five band
 *       colours. Level names under the bar, inside each segment's button. The bar IS the control:
 *       each segment is a button with `aria-pressed`, a strong outline when selected, and native
 *       keyboard operation (Tab, Enter, Space).
 *     - Opens on the city's first (best) level: no city publishes a city-wide current level, so
 *       nothing is pre-selected from data.
 *     - One panel below for the selected level: the level's band chip (or the merged label), then the
 *       advice as group rows. "General population" (the city's `group: null` items) first and OPEN;
 *       the city's groups after it, in data order, COLLAPSED (name and chevron). A level with no
 *       general items has no General population row and its group rows start open. Choosing another
 *       level resets the rows to those defaults.
 *     - Same layout on a phone: the bar spans the width, the panel sits below.
 *
 * Advice text
 *   Exactly as in the data, except that IBOCA's dangling footnote markers "(a)" to "(d)" are
 *   stripped here at display time (`withoutFootnoteMarkers`). The data files are unchanged, and the
 *   sensor detail's advice block keeps v1's behaviour.
 *
 * Accessibility
 *   Segments are a labelled group of toggle buttons (aria-pressed), at least 56px tall. Group rows are
 *   disclosure buttons (aria-expanded, aria-controls). The panel is a region named by the level.
 *
 * Key exports: AdviceLevelSelector (named)
 * External dependencies: react, lucide-react, ./city-ui (BandChip), ./AdviceSection (AdviceTile
 *   type), ../../_data/indexes, ../../_data/v2-copy, ../../_data/city-page (types).
 */

'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { BandChip } from './city-ui'
import type { AdviceTile } from './AdviceSection'
import { levelDisplayName } from '../../_data/indexes'
import type { CityAirQualityIndex } from '../../_data/indexes'
import type { AdviceItem, CityPage } from '../../_data/city-page'
import { GENERAL_POPULATION_LABEL, mergedBandLabel } from '../../_data/v2-copy'

/** Matches IBOCA's footnote markers "(a)" to "(d)" and the space before them, if any. */
const FOOTNOTE_MARKER = /\s?\([a-d]\)/g

/** An advice item's text without the dangling footnote markers (display only). Pure. */
function withoutFootnoteMarkers(text: string): string {
  return text.replace(FOOTNOTE_MARKER, '')
}

/** One group row in the panel: General population (group null) or a named group. */
type GroupRow = {
  /** Stable key: '' for General population, else the group's name. */
  key: string
  label: string
  items: AdviceItem[]
}

/** The panel's group rows for one band: general items first, then groups in data order. Pure. */
function groupRowsFor(city: CityPage, band: number): GroupRow[] {
  const items = city.advice[band] ?? []
  const rows: GroupRow[] = []
  const general = items.filter((item) => item.group === null)
  if (general.length > 0) rows.push({ key: '', label: GENERAL_POPULATION_LABEL, items: general })
  const groups: string[] = []
  items.forEach((item) => {
    if (item.group !== null && !groups.includes(item.group)) groups.push(item.group)
  })
  groups.forEach((group) => {
    rows.push({ key: group, label: group, items: items.filter((item) => item.group === group) })
  })
  return rows
}

/**
 * Which rows start open (spec 8a): General population only; with no General population row, every
 * group row. Pure.
 */
function defaultOpenRows(rows: GroupRow[]): string[] {
  const hasGeneral = rows.some((row) => row.key === '')
  return hasGeneral ? [''] : rows.map((row) => row.key)
}

/** The label of a segment: the level's name, or "[first] to [last]" for a merged one. Pure. */
function segmentLabel(tile: AdviceTile): string {
  const first = tile.levels[0]
  const last = tile.levels[tile.levels.length - 1]
  return tile.levels.length > 1 ? mergedBandLabel(levelDisplayName(first), levelDisplayName(last)) : levelDisplayName(first)
}

/** Props for AdviceLevelSelector. */
type AdviceLevelSelectorProps = {
  city: CityPage
  index: CityAirQualityIndex
  /** The segments, best first (`adviceTilesFor`). */
  tiles: AdviceTile[]
}

/** The segmented bar and the selected level's panel. */
export function AdviceLevelSelector({ city, index, tiles }: AdviceLevelSelectorProps) {
  const [selected, setSelected] = useState(0)
  const tile = tiles[selected] ?? tiles[0]
  const band = tile.levels[0].order
  const rows = groupRowsFor(city, band)
  const [openRows, setOpenRows] = useState<string[]>(() => defaultOpenRows(groupRowsFor(city, tiles[0].levels[0].order)))
  const panelId = `bda-advice-panel-${city.slug}`

  /** Select a segment and reset its rows to the defaults. */
  const choose = (position: number) => {
    const next = tiles[position]
    if (next === undefined) return
    setSelected(position)
    setOpenRows(defaultOpenRows(groupRowsFor(city, next.levels[0].order)))
  }

  /** Open or close one group row. */
  const toggleRow = (key: string) => {
    setOpenRows((current) => (current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]))
  }

  return (
    <div data-advice-selector="">
      {/* The bar: full width, one segment per distinct piece of advice, names under the colours. */}
      <div role="group" aria-label={`${index.name} levels`} className="flex w-full gap-1" data-advice-segments={tiles.length}>
        {tiles.map((entry, position) => {
          const pressed = position === selected
          return (
            <button
              key={entry.levels[0].order}
              type="button"
              aria-pressed={pressed}
              aria-controls={panelId}
              onClick={() => choose(position)}
              data-advice-segment={entry.levels.map((level) => level.order).join('-')}
              className={`flex min-h-14 min-w-0 flex-1 flex-col items-stretch gap-1.5 rounded-lg p-1 text-center transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                pressed ? 'outline-2 outline-foreground' : ''
              }`}
            >
              <span aria-hidden="true" className="flex h-6 overflow-hidden rounded-md border border-foreground/10">
                {entry.levels.map((level) => (
                  <span key={level.order} className="flex-1" style={{ backgroundColor: level.hex }} />
                ))}
              </span>
              <span
                lang="en"
                className={`block break-words text-[11px] leading-tight [hyphens:auto] sm:text-xs ${
                  pressed ? 'font-bold text-foreground' : 'text-foreground/75'
                }`}
              >
                {segmentLabel(entry)}
              </span>
            </button>
          )
        })}
      </div>

      {/* The selected level's panel. */}
      <section
        id={panelId}
        aria-label={`${index.name}: ${segmentLabel(tile)}`}
        className="mt-4 rounded-2xl border border-border bg-background p-4 shadow-sm"
        data-advice-panel={tile.levels.map((level) => level.order).join('-')}
      >
        {tile.levels.length > 1 ? (
          <span
            className="inline-flex items-center whitespace-nowrap rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold leading-tight text-foreground"
            data-band-capsule={`${tile.levels[0].order}-${tile.levels[tile.levels.length - 1].order}`}
          >
            {segmentLabel(tile)}
          </span>
        ) : (
          <BandChip index={index} band={band} pollutant={null} stale={false} />
        )}

        <ul className="mt-3 divide-y divide-border border-y border-border">
          {rows.map((row) => {
            const open = openRows.includes(row.key)
            const rowId = `bda-advice-${city.slug}-${band}-${row.key === '' ? 'general' : row.label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
            return (
              <li key={row.key} data-advice-row={row.key === '' ? 'general' : row.key} data-open={open ? 'true' : 'false'}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={rowId}
                  onClick={() => toggleRow(row.key)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span className="min-w-0">{row.label}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && (
                  <ul id={rowId} className="list-disc space-y-1 pb-4 pl-5 text-sm leading-snug text-foreground/90">
                    {row.items.map((item) => (
                      <li key={item.text}>{withoutFootnoteMarkers(item.text)}</li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

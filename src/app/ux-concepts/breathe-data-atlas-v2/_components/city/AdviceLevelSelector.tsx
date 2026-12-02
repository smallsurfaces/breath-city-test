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
 *       general items has no General population row and its group rows start open. (Iteration 3:
 *       those are the defaults before the visitor toggles a row; see below.)
 *     - Same layout on a phone: the bar spans the width, the panel sits below.
 *
 * Iteration 3 (Jack, 2026-12-02): changing level no longer resets the rows. Their open/closed
 *   state is remembered by group name (see displayedOpenRows): General population is open on first
 *   load and then follows the visitor's choice like any other row; groups the new level lacks are
 *   simply absent; a level that would show every row closed opens its first row ON ARRIVAL only (a
 *   direct click always toggles). Row headers and tabs show their ring on focus-visible only and
 *   suppress the touch tap highlight, so nothing looks stuck after a tap.
 *
 * Iteration 4 (Jack, 2026-12-02): a TAB pattern. The bar is a tablist (role tab, aria-selected,
 *   aria-controls, roving tabindex, Left/Right/Home/End); the panel is a tabpanel labelled by the
 *   selected tab. The selected tab joins the panel (shared light tint, steel border continuing, no
 *   line between). The band chip in the panel is gone. Each group is its own white card on the tint,
 *   General population first. The remembered-state rules above are unchanged. Supersedes the
 *   toggle-button (aria-pressed) and divider-row wording above.
 *
 * Advice text
 *   Exactly as in the data, shown through adviceDisplayText (../../_data/advice-display): IBOCA's
 *   dangling footnote markers "(a)" to "(d)" stripped, and a full stop added where an item has no
 *   terminal punctuation. The data files are unchanged. The station detail's advice block uses the
 *   same helper (iteration 3).
 *
 * Accessibility
 *   Segments are a labelled group of toggle buttons (aria-pressed), at least 56px tall. Group rows are
 *   disclosure buttons (aria-expanded, aria-controls). The panel is a region named by the level.
 *
 * Key exports: AdviceLevelSelector (named)
 * External dependencies: react, lucide-react, ./AdviceSection (AdviceTile
 *   type), ../../_data/indexes, ../../_data/v2-copy, ../../_data/advice-display,
 *   ../../_data/city-page (types).
 */

'use client'

import { useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { AdviceTile } from './AdviceSection'
import { levelDisplayName } from '../../_data/indexes'
import type { CityAirQualityIndex } from '../../_data/indexes'
import type { AdviceItem, CityPage } from '../../_data/city-page'
import { GENERAL_POPULATION_LABEL, mergedBandLabel } from '../../_data/v2-copy'
import { adviceDisplayText } from '../../_data/advice-display'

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

/**
 * The rows shown open (iteration 3, Jack). Before the visitor has toggled anything: the level's
 * defaults (General population open; with no General population row, every group row open). After:
 * each row by its remembered state by group name (never seen: closed).
 *
 * The never-empty fallback (open the first row when every row would be closed) applies only when
 * `allowFallback` is true, i.e. on arriving at a level (first load or a level change). A direct
 * click on a row always toggles it, even if that leaves every row on the level closed (fix, Jack's
 * 375px review: General population could not be collapsed on a two-row level). Pure.
 */
function displayedOpenRows(
  rows: GroupRow[],
  touched: boolean,
  remembered: Record<string, boolean>,
  allowFallback: boolean,
): string[] {
  if (!touched) return defaultOpenRows(rows)
  const open = rows.filter((row) => remembered[row.key] === true).map((row) => row.key)
  if (allowFallback && open.length === 0 && rows.length > 0) return [rows[0].key]
  return open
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
  // Iteration 3 (Jack): the rows' open/closed state is remembered BY GROUP NAME across levels.
  // `touched` stays false until the visitor opens or closes a row; until then each level shows its
  // defaults. General population ('') starts remembered as open.
  const [touched, setTouched] = useState(false)
  const [remembered, setRemembered] = useState<Record<string, boolean>>({ '': true })
  // True on arriving at a level (first load, level change); false once the visitor toggles a row
  // on it, so their click is never overridden by the never-empty fallback.
  const [allowFallback, setAllowFallback] = useState(true)
  const tile = tiles[selected] ?? tiles[0]
  const band = tile.levels[0].order
  const rows = groupRowsFor(city, band)
  const openRows = displayedOpenRows(rows, touched, remembered, allowFallback)
  const panelId = `bda-advice-panel-${city.slug}`

  /** Select a segment. The rows keep their remembered state (nothing is reset). */
  const choose = (position: number) => {
    if (tiles[position] === undefined) return
    setSelected(position)
    setAllowFallback(true)
  }

  /**
   * Open or close one group row. The rows as currently shown are written into memory first, so a
   * row shown open by a default (or by the never-empty fallback) is remembered as open, then the
   * chosen row flips.
   */
  const toggleRow = (key: string) => {
    const next: Record<string, boolean> = { ...remembered }
    rows.forEach((row) => {
      next[row.key] = openRows.includes(row.key)
    })
    next[key] = !openRows.includes(key)
    setRemembered(next)
    setTouched(true)
    setAllowFallback(false)
  }

  const tabIdFor = (position: number) => `bda-advice-tab-${city.slug}-${position}`

  /**
   * Tab keyboard (WAI-ARIA tabs, automatic activation): Left/Right move to the previous/next tab,
   * wrapping; Home/End to the first/last. The new tab is selected and focused.
   */
  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, position: number) => {
    const last = tiles.length - 1
    let target: number | null = null
    if (event.key === 'ArrowRight') target = position === last ? 0 : position + 1
    if (event.key === 'ArrowLeft') target = position === 0 ? last : position - 1
    if (event.key === 'Home') target = 0
    if (event.key === 'End') target = last
    if (target === null) return
    event.preventDefault()
    choose(target)
    document.getElementById(tabIdFor(target))?.focus()
  }

  return (
    <div data-advice-selector="">
      {/* Iteration 5 (Jack): every label shows at every width. On a phone the labels stay at 11px
          (the minimum), centred, wrapping only between words (no hyphenation, no mid-word breaks),
          up to two lines; tabs stretch to one height with labels top-aligned under the bars. Below
          640px (Tailwind `sm`) the selected label is normal weight (Jack: bold "Hazardous", 57.6px,
          cannot fit at 320px) and the gap and side padding drop to 0, giving a 55.6px label box at
          320px for the widest word, "Hazardous" at 53.8px. From 640px up the selected label is bold. */}
      {/* Iteration 4 (Jack): a tab strip. Each tab keeps its colour bar(s) and the level name under
          them. The selected tab joins the panel: same tint, the steel border running from the tab
          into the panel, and no line between them (the tab overlaps the panel's top border by 1px
          and covers it with its own tint). Steel, not the semantic border: the tint IS the light
          grey the semantic border uses, so that border would vanish on it. */}
      <div role="tablist" aria-label={`${index.name} levels`} className="relative z-10 flex w-full items-stretch gap-0 sm:gap-1" data-advice-segments={tiles.length}>
        {tiles.map((entry, position) => {
          const isSelected = position === selected
          return (
            <button
              key={entry.levels[0].order}
              id={tabIdFor(position)}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => choose(position)}
              onKeyDown={(event) => handleTabKeyDown(event, position)}
              data-advice-segment={entry.levels.map((level) => level.order).join('-')}
              className={`flex min-h-14 min-w-0 flex-1 flex-col items-stretch justify-start gap-1.5 border px-0 py-1.5 text-center sm:p-1.5 outline-none transition-colors [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                isSelected ? '-mb-px rounded-t-xl border-b-0 bg-muted pb-2.5' : 'rounded-t-xl border-transparent hover:bg-muted'
              }`}
              style={isSelected ? { borderColor: 'var(--bc-color-steel)' } : undefined}
            >
              <span aria-hidden="true" className="flex h-6 overflow-hidden rounded-md border border-foreground/10">
                {entry.levels.map((level) => (
                  <span key={level.order} className="flex-1" style={{ backgroundColor: level.hex }} />
                ))}
              </span>
              <span
                lang="en"
                className={`block text-[11px] leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] sm:text-xs ${
                  isSelected ? 'font-normal text-foreground sm:font-bold' : 'text-foreground/75'
                }`}
              >
                {segmentLabel(entry)}
              </span>
            </button>
          )
        })}
      </div>

      {/* The selected level's panel. No band chip (iteration 4): the tab already names the level.
          The corner under the first or last tab stays square so the tab's border runs straight on. */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabIdFor(selected)}
        tabIndex={0}
        className={`rounded-2xl border bg-muted p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:p-4 ${
          selected === 0 ? 'rounded-tl-none' : ''
        } ${selected === tiles.length - 1 ? 'rounded-tr-none' : ''}`}
        style={{ borderColor: 'var(--bc-color-steel)' }}
        data-advice-panel={tile.levels.map((level) => level.order).join('-')}
      >
        {/* Iteration 4: each group in its own white card (the page's card language), General
            population first; a small gap between cards, no divider rows. */}
        <ul className="space-y-2">
          {rows.map((row) => {
            const open = openRows.includes(row.key)
            const rowId = `bda-advice-${city.slug}-${band}-${row.key === '' ? 'general' : row.label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
            return (
              <li
                key={row.key}
                className="overflow-hidden rounded-xl border bg-background shadow-sm"
                style={{ borderColor: 'var(--bc-color-steel)' }}
                data-advice-row={row.key === '' ? 'general' : row.key}
                data-open={open ? 'true' : 'false'}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={rowId}
                  onClick={() => toggleRow(row.key)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm font-semibold text-foreground outline-none [-webkit-tap-highlight-color:transparent] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
                >
                  <span className="min-w-0">{row.label}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {/* Always rendered, `hidden` while collapsed, so the header's aria-controls always
                    points at an element that exists (bug-tester pre-share bug 10). */}
                <ul id={rowId} hidden={!open} className="list-disc space-y-1 pb-4 pl-9 pr-4 text-sm leading-snug text-foreground/90">
                  {row.items.map((item) => (
                    <li key={item.text}>{adviceDisplayText(item.text)}</li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

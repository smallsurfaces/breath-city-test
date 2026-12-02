/**
 * CitySection.tsx — the city's air quality network section, and the separate "Breathe Cities in
 * [City]" section below it (spec section 6, reworked in iteration 2, decisions F, G, H and I).
 *
 * Purpose
 *   CitySection, "[City]'s air quality network" (decision F): two groups of tiles only.
 *     - "Sensor types" (iteration 3, decision E1): one tile per sensor type, number first (a bare
 *       count, "16", leads) and a sample sparkline across the tile's full width whose start year
 *       sits under the line's left end. Two columns across the full content width at every size
 *       (E2). Opens the sensor-type pop-up (decision H).
 *     - "Pollutants monitored (number of sensors)" (E1): one tile per pollutant the city measures,
 *       the pollutant name leading ("PM2.5" larger than "24", E5), and the sparkline. Two columns
 *       on a phone, four from tablet (768px) up (E3). Opens the pollutant pop-up (decision G).
 *     The counts are the map's markers (16 reference grade plus 8 low-cost; all 24 measure PM2.5).
 *     The WHOLE tile is the click target, with a visible affordance: a hover and press state and a
 *     small arrow. No text links, no "Sample figure" pills (decision K2: the nav's notice is the
 *     one disclosure). A city with under one year of archive shows the count only (spec 6.2).
 *   BreatheCitiesSection, "Breathe Cities in [City]" (decision I; iteration 3, decision F): the
 *   population ("8.0 million (2022)") with NO "i", then the blurb, then "More on [City]'s programmes
 *   and policies on [Breathe Cities]". The real build needs the population source back (DANE); the
 *   provenance stays in the data file.
 *   Counts are of the city's own sensors; nothing is ranked or compared (rule 3).
 *
 * Iteration 4 (round 3 decision F)
 *   Both tile kinds share one layout: title top left (a sensor type with its icon, or the pollutant
 *   name, bold), the count in the bottom-right corner, larger than the title and aligned with the
 *   sparkline's end, the sparkline from the left edge to just before it, the start year under its
 *   left end. Sensor-type counts are bold (number-led); pollutant counts are light.
 *
 * v2 (SPEC 2026-12-02, BP feedback)
 *   - Section 6: sensor-type tiles are static (not buttons, no arrow, no pop-up): icon and name,
 *     the count (largest), then the description from the old pop-up, word for word. No sparkline,
 *     no start year (`sensorTypeGrowth` stays in the data, unrendered). One column on a phone, two
 *     from 768px.
 *   - Section 7: PM2.5 and NO₂ lead as two larger tiles on the same two-up grid; every other
 *     published pollutant follows in the small-tile grid, no heading. Tiles still open the pollutant
 *     pop-up, whose advice ladder is replaced by a pointer to the advice section (7a, Explainers).
 *   The paragraphs above describe v1 and are kept for the record.
 *
 * Accessibility
 *   Each tile is a button (at least 56px tall) whose name says what it is and what it opens. The
 *   pop-up opens in AtlasDialog, which traps focus and returns it to the tile. A pollutant tile's
 *   source icon is its own sibling button, named with the city's category, with a tooltip.
 *
 * Key exports: CitySection, BreatheCitiesSection (named)
 * External dependencies: react, lucide-react, @/components/concept, ./AtlasDialog, ./Explainers,
 *   ./city-ui, ../../_data/bogota,
 *   ../../_data/city-sensors, ../../_data/pollutant-explainers.
 */

'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { ConceptSectionHeader } from '@/components/concept'
import { AtlasDialog } from './AtlasDialog'
import { PollutantExplainerFull, SENSOR_KIND_DESCRIPTIONS } from './Explainers'
import type { SensorKind } from './Explainers'
import { PassiveTubeIcon, PollutantText, SensorTypeIcon } from './city-ui'
import { ADVICE_SECTION_ID, hasAdviceSection } from './AdviceSection'
import type { CityPage, LargestSource } from '../../_data/city-page'
import { SourceIcon } from './SourceIcon'
import { POLLUTANT_NAMES, sensorTypeLabel } from '../../_data/city-sensors'
import type { PollutantId, SensorType } from '../../_data/city-sensors'

/** What the pop-up is showing (v2: the pollutant pop-up only; the sensor-type pop-up is gone). */
type OpenExplainer = { kind: 'pollutant'; pollutant: PollutantId } | null

/** v2 (spec section 7): the pollutants that lead as two larger tiles, in this order. */
const PRIORITY_POLLUTANTS: readonly PollutantId[] = ['PM2.5', 'NO₂']

/** v2: the two-up grid shared by the sensor-type tiles and the larger pollutant tiles (one column on a phone, two from 768px). */
const TWO_UP_GRID = 'grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-2'

/** Tile surface: the whole tile is the target, with hover, press and focus states. */
const TILE =
  'group relative flex min-h-14 w-full min-w-0 flex-col items-stretch gap-2 rounded-2xl border border-border bg-background p-4 text-left shadow-sm transition-[border-color,background-color,transform] hover:border-foreground/40 hover:bg-muted active:scale-[0.99] active:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

/** Static tile surface (v2, spec section 6): the sensor-type tiles are no longer buttons. */
const STATIC_TILE = 'flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-border bg-background p-4 shadow-sm'

/** Props for SensorTypeTile. */
type SensorTypeTileProps = {
  title: string
  icon: ReactNode
  count: number
  /** What this sensor kind is, word for word from the v1 pop-up (SENSOR_KIND_DESCRIPTIONS). */
  description: string
}

/**
 * One sensor-type tile (v2, spec section 6): the marker icon and the name at the top, the count
 * (still the largest element), then the description that used to sit in the sensor-type pop-up. Not
 * a button, no arrow, no hover affordance; no sparkline and no start year (BP: no graph over time).
 */
function SensorTypeTile({ title, icon, count, description }: SensorTypeTileProps) {
  return (
    <div className={STATIC_TILE} data-sensor-type-tile="">
      <span className="flex items-start gap-2 text-sm font-semibold leading-snug text-foreground">
        <span className="mt-1 flex">{icon}</span>
        <span className="min-w-0 break-words">{title}</span>
      </span>
      <span data-tile-count="" className="text-4xl font-bold leading-none tabular-nums text-foreground">
        {count}
      </span>
      <p className="text-sm leading-relaxed text-foreground/85">{description}</p>
    </div>
  )
}

/** Props for PollutantTile. */
type PollutantTileProps = {
  pollutant: PollutantId
  /** v2 (spec section 7): 'large' for PM2.5 and NO₂, which lead; 'small' for the rest. */
  size: 'large' | 'small'
  /** The pollutant's largest source in the city (decision J), or null: notation only. */
  source: LargestSource | null
  onOpen: () => void
}

/**
 * One pollutant tile (round 3 decisions I and J): the pollutant's notation and its arrow, and, where
 * the city's own source study names a largest source, that source's ICON ONLY (round 3, Jack: the
 * text label under it is gone). The city's category wording stays as the icon's accessible name and
 * as a hover / focus / tap tooltip, and in the tile's own name. No count and no sparkline (decision
 * I: a rising line read as the pollutant trending up).
 *
 * Structure: the tile is a box holding two SIBLING buttons, never one nested in the other. The main
 * button's ::after covers the whole tile, so the whole tile still opens the pop-up; the source icon
 * button sits above it and only toggles its tooltip.
 */
function PollutantTile({ pollutant, size, source, onOpen }: PollutantTileProps) {
  return (
    <div className={`${TILE} ${size === 'large' ? 'min-h-32' : ''}`} data-pollutant-tile={pollutant} data-pollutant-size={size}>
      <button
        type="button"
        onClick={onOpen}
        className={`min-w-0 break-words pr-9 text-left font-bold leading-tight text-foreground outline-none ${size === 'large' ? 'text-3xl' : 'text-lg'} after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-foreground`}
        aria-label={`${pollutant}${source === null ? '' : `, largest source: ${source.label}`}. Opens about ${pollutant}`}
      >
        <PollutantText text={pollutant} />
      </button>
      {source !== null && <SourceTooltipIcon source={source} />}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-border text-foreground/70 transition-transform group-hover:translate-x-0.5 group-hover:border-foreground/40 group-hover:text-foreground"
      >
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </div>
  )
}

/** Props for SourceTooltipIcon. */
type SourceTooltipIconProps = {
  source: LargestSource
}

/**
 * The largest-source icon on a pollutant tile, with the city's category wording as its accessible
 * name and as a tooltip on hover, keyboard focus or tap (the BandScale tooltip pattern). Side
 * effect: while open by tap, a tap elsewhere or Escape closes it.
 */
function SourceTooltipIcon({ source }: SourceTooltipIconProps) {
  const [tapped, setTapped] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!tapped) return
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current
      if (root !== null && event.target instanceof Node && root.contains(event.target)) return
      setTapped(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTapped(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [tapped])
  return (
    <span ref={rootRef} className="relative z-10 mt-auto self-start pt-1" data-largest-source={source.icon}>
      <button
        type="button"
        aria-label={source.label}
        onClick={() => setTapped((open) => !open)}
        className="group/source relative -m-1 flex cursor-default rounded-md p-1 text-foreground/75 before:absolute before:-inset-2 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <SourceIcon icon={source.icon} className="h-6 w-6" />
        <span
          role="tooltip"
          data-source-tooltip=""
          className={`pointer-events-none absolute left-full top-1/2 z-20 ml-2 w-max max-w-[9rem] -translate-y-1/2 rounded-md bg-foreground px-2 py-1 text-left text-xs font-semibold leading-tight text-background shadow-md group-hover/source:block group-focus-visible/source:block ${
            tapped ? 'block' : 'hidden'
          }`}
        >
          {source.label}
        </span>
      </button>
    </span>
  )
}

/** Props for CitySection. */
type CitySectionProps = {
  city: CityPage
}

/** Sites measuring a pollutant: the number of the city's sensors that report it. Pure. */
function sitesMeasuring(city: CityPage, pollutant: PollutantId): number {
  return city.sensors.filter((sensor) => sensor.readings.some((reading) => reading.pollutant === pollutant)).length
}

/**
 * Close the pop-up, then bring the advice section into view and focus it (v2, spec 7a). The short
 * delay lets the dialog finish closing and return focus to the tile first; focusing the section
 * afterwards leaves keyboard and screen reader users on the advice, not back on the tile.
 * Side effect: scroll and focus.
 */
function scrollToAdvice() {
  window.setTimeout(() => {
    const target = document.getElementById(ADVICE_SECTION_ID)
    if (target === null) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    target.focus({ preventScroll: true })
  }, 150)
}

/** The air quality network section. */
export function CitySection({ city }: CitySectionProps) {
  const [open, setOpen] = useState<OpenExplainer>(null)
  // Only the sensor types the city has (Brussels and Milan: reference grade only).
  const types: SensorType[] = (['reference-grade', 'low-cost'] as SensorType[]).filter((type) =>
    city.sensors.some((sensor) => sensor.type === type),
  )
  // Decision X: exactly the city's published list (the build checks each has a reporting station).
  // v2 (spec section 7): PM2.5 and NO₂ lead as larger tiles; the rest keep the published order.
  const largePollutants = PRIORITY_POLLUTANTS.filter((pollutant) => city.publishedPollutants.includes(pollutant))
  const smallPollutants = city.publishedPollutants.filter((pollutant) => !PRIORITY_POLLUTANTS.includes(pollutant))
  // The pop-up's pointer line links to the advice section, so it shows only where that exists.
  const adviceSection = hasAdviceSection(city)

  const dialogTitle =
    open === null ? '' : POLLUTANT_NAMES[open.pollutant] === open.pollutant ? open.pollutant : `${open.pollutant}: ${POLLUTANT_NAMES[open.pollutant]}`

  const pollutantTile = (pollutant: PollutantId, size: 'large' | 'small') => (
    <PollutantTile
      key={pollutant}
      pollutant={pollutant}
      size={size}
      source={city.pollutants[pollutant]?.largestSource ?? null}
      onOpen={() => setOpen({ kind: 'pollutant', pollutant })}
    />
  )

  return (
    <section aria-label={`${city.name}’s air quality network`} className="mx-auto max-w-6xl px-4">
      {/* Bug-tester pre-share bug 4: curly apostrophe, as the rest of v2's copy. */}
      <ConceptSectionHeader heading={`${city.name}’s air quality network`} className="mb-6" />

      <div className="space-y-8">
        <div>
          <h3 className="mb-3 text-base font-semibold text-foreground">Sensor types</h3>
          {/* v2 (spec section 6): one column on a phone, two from tablet (768px) up. Tiles are not
              buttons: icon and name, count, then what the sensor type is. */}
          <div className={TWO_UP_GRID} data-tile-grid="sensor-types">
            {types.map((type) => (
              <SensorTypeTile
                key={type}
                title={sensorTypeLabel(type)}
                icon={<SensorTypeIcon type={type} fill={null} />}
                count={city.sensors.filter((sensor) => sensor.type === type).length}
                description={SENSOR_KIND_DESCRIPTIONS[type as SensorKind]}
              />
            ))}
            {/* Round 3 decision S: the city's passive tubes, never on the map. */}
            {city.passiveTubes !== null && (
              <SensorTypeTile
                title="Passive NO₂ diffusion tubes"
                icon={<PassiveTubeIcon />}
                count={city.passiveTubes.count}
                description={SENSOR_KIND_DESCRIPTIONS['passive-tubes']}
              />
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-foreground">Pollutants monitored</h3>
          {/* v2 (spec section 7): PM2.5 and NO₂ first, as two larger tiles on the sensor-type tiles'
              grid; a city publishing only one shows it alone at large size. */}
          {largePollutants.length > 0 && (
            <div className={TWO_UP_GRID} data-tile-grid="pollutants-priority">
              {largePollutants.map((pollutant) => pollutantTile(pollutant, 'large'))}
            </div>
          )}
          {/* Every other published pollutant in the existing small-tile grid (two columns on a
              phone, four from tablet up), in the city's own order. No heading: the size difference
              carries the priority. */}
          {smallPollutants.length > 0 && (
            <div
              className={`grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-4 ${largePollutants.length > 0 ? 'mt-3' : ''}`}
              data-tile-grid="pollutants"
            >
              {smallPollutants.map((pollutant) => pollutantTile(pollutant, 'small'))}
            </div>
          )}
        </div>
      </div>

      <AtlasDialog
        open={open !== null}
        onOpenChange={(next) => {
          if (!next) setOpen(null)
        }}
        eyebrow={open !== null ? 'Pollutant' : ''}
        title={dialogTitle}
      >
        {open !== null && (
          <PollutantExplainerFull
            city={city}
            pollutant={open.pollutant}
            sites={sitesMeasuring(city, open.pollutant)}
            series={null}
            showSparkline={false}
            onSeeAdvice={
              adviceSection
                ? () => {
                    setOpen(null)
                    scrollToAdvice()
                  }
                : null
            }
          />
        )}
      </AtlasDialog>
    </section>
  )
}

/** Props for BreatheCitiesSection. */
type BreatheCitiesSectionProps = {
  city: CityPage
}

/** "Breathe Cities in [City]" (decision I; order reworked in iteration 3, decision F). Server-safe. */
export function BreatheCitiesSection({ city }: BreatheCitiesSectionProps) {
  return (
    <section aria-label={`Breathe Cities in ${city.name}`} className="mx-auto max-w-6xl px-4">
      <ConceptSectionHeader heading={`Breathe Cities in ${city.name}`} className="mb-6" />
      {/* Round 3 decision Q: the section runs the full content width. */}
      <div className="space-y-6">
        {/* Iteration 3 (decision F): population first, with no "i", then the blurb, then the link. */}
        {city.placeFacts.length > 0 && (
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            {city.placeFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-sm text-foreground/70">{fact.label}</dt>
                <dd className="text-xl font-bold text-foreground">
                  {/* Round 3 decision P: the value only; the year stays in the data's provenance. */}
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <p className="text-base leading-relaxed text-foreground/85">{city.bcIntro.text}</p>

        {city.bcIntro.link !== null && (
        <p className="text-base text-foreground/85">
          {city.bcIntro.linkLead}{' '}
          <a
            href={city.bcIntro.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center gap-1 rounded-lg align-middle font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {city.bcIntro.link.label}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>
        )}
      </div>
    </section>
  )
}

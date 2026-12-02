import Link from "next/link";
import { CONCEPTS } from "./_data/concept-registry";

/** Visual concepts — Figma visual mockups of existing UX concepts. Each has an internal hub page
    (route) plus the external Figma prototype link (figmaHref). Title mirrors the UX concept's. */
const VISUAL_CONCEPTS = [
  {
    title: CONCEPTS.roadmap.title,
    description: "Visual mockup of the UX concept — previous work stream",
    route: "/visual-concepts/bc-aq-roadmap",
    figmaHref: "https://www.figma.com/proto/xyPcakbg26AL59CnFRDYWW/Breathe-Cities-V2?node-id=7932-21&viewport=588%2C148%2C0.15&t=CcifXU4zt9pZkJId-1&scaling=min-zoom&content-scaling=fixed&page-id=7932%3A2",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-10 p-8 bg-background">
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "var(--bc-semantic-brand)" }}
        >
          <span className="text-xl font-bold" style={{ color: "var(--bc-color-white)" }}>
            BC
          </span>
        </div>

        <h1
          className="text-4xl font-bold tracking-tight"
          style={{ color: "var(--bc-semantic-text)" }}
        >
          Design Hub
        </h1>

        <p
          className="text-base max-w-md"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Research, concepts, visual directions, the design system, and
          integrations for Breathe Cities.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Research
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xl">
          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              JTBD Framework — Matrix
            </span>
            <Link
              href="/jtbd-framework"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Open →
            </Link>
          </div>

          {/* AQ Product Landscape: an external FigJam board (added 2026-10-25, Jack), so a plain
              anchor that opens in a new tab, styled like the JTBD row's "Open →" button. */}
          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              AQ Product Landscape
            </span>
            <a
              href="https://www.figma.com/board/BzmDMIoBLERR8C9n0q2Y1e/AQ-product-landscape?node-id=157-874"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="AQ Product Landscape, open FigJam board (opens in a new tab)"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Open →
            </a>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          UX Concepts
        </p>

        {/* Concept catalogue. Each concept has exactly ONE shipping build after the v1-retire
            pass, so every entry is a single "Open →" pointing at the concept's canonical route.
            Both the display title AND the route come from the single-source concept registry
            (src/app/_data/concept-registry.ts) so the hub label, the route, and the per-concept
            PrototypeHeader bar never drift. */}
        <div className="flex flex-col gap-3 w-full max-w-xl">
          {[
            CONCEPTS.roadmap,
            CONCEPTS.residentConcerns,
            CONCEPTS.toolkit,
            CONCEPTS.aqNetwork,
            CONCEPTS.globalToolkitNetwork,
            CONCEPTS.breatheAtlas,
            CONCEPTS.breatheDataAtlas,
            CONCEPTS.breatheDataAtlasV2,
          ].map((concept) => (
            <div key={concept.route} className="flex items-center gap-3">
              <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
                {concept.title}
              </span>
              <Link
                href={concept.route}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: "var(--bc-semantic-brand)",
                  color: "var(--bc-color-white)",
                  borderRadius: "var(--bc-border-radius-md)",
                }}
              >
                Open →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Concepts — parallel exploration layer that forks from the wireframe-locked UX
          concepts, so visual brand work (Söhne, BC blue, graphic elements) can evolve without
          leaking into the wireframe-locked UX surfaces. Each entry is a sandbox route under
          /visual-concepts/. Same card pattern as UX Concepts — single "Open →" per build. */}
      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Visual Concepts
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xl">
          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              Global Site Visual Concept - BC AQ Roadmap V1
            </span>
            <Link
              href="/visual-concepts/best-practice-roadmap-v1"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Open →
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Visual Concepts
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xl">
          {VISUAL_CONCEPTS.map((concept) => (
            <div key={concept.route} className="flex items-center gap-3">
              <div className="flex flex-col w-52 shrink-0">
                <span className="text-sm" style={{ color: "var(--bc-semantic-text)" }}>
                  {concept.title}
                </span>
                <span className="text-xs" style={{ color: "var(--bc-semantic-muted)" }}>
                  {concept.description}
                </span>
              </div>
              <div className="flex flex-col items-start gap-1">
                <Link
                  href={concept.route}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: "var(--bc-semantic-brand)",
                    color: "var(--bc-color-white)",
                    borderRadius: "var(--bc-border-radius-md)",
                  }}
                >
                  Open →
                </Link>
                <a
                  href={concept.figmaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${concept.title} — open Figma prototype (opens in a new tab)`}
                  className="text-xs underline"
                  style={{ color: "var(--bc-semantic-muted)" }}
                >
                  Open in Figma <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Design System
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xl">
          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              Component Library & Tokens
            </span>
            <Link
              href="/design-system"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Open →
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--bc-semantic-muted)" }}
        >
          Integrations
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xl">
          {/* IBOCA 2.0 station panel — static prototype in IBOCA's own stack (jQuery + Bootstrap 3
              host, web-component panel) served from public/. Plain <a>, not Link: it is a static
              file, not an App Router route, and public/ does not serve directory index files. */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col w-52 shrink-0">
              <span className="text-sm" style={{ color: "var(--bc-semantic-text)" }}>
                IBOCA 2.0 — Bogotá station panel
              </span>
              <span className="text-xs" style={{ color: "var(--bc-semantic-muted)" }}>
                Design-to-build test — IBOCA&apos;s own stack, snapshot data
              </span>
            </div>
            <a
              href="/ux-concepts/iboca-panel/index.html"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Prototype →
            </a>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col w-52 shrink-0">
              <span className="text-sm" style={{ color: "var(--bc-semantic-text)" }}>
                Air Quality — Live OpenAQ Data (London / Accra)
              </span>
              <span className="text-xs" style={{ color: "var(--bc-semantic-muted)" }}>
                Integration / plumbing test — live Mapbox + OpenAQ
              </span>
            </div>
            <Link
              href="/direction-2-live-data"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Live Map →
            </Link>
          </div>

          {/* Direction-01 Mapbox prototypes — regrouped here under Integrations (they are
              live-Mapbox plumbing explorations, not catalogue UX concepts). Routes unchanged. */}
          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              Direction 01 — Mapbox Prototype
            </span>
            <Link
              href="/direction-1-mapbox"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Live Map →
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm w-52 shrink-0" style={{ color: "var(--bc-semantic-text)" }}>
              Direction 01 — PM2.5 Triangulation Concept
            </span>
            <Link
              href="/direction-1-mapbox-v2"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: "var(--bc-semantic-brand)",
                color: "var(--bc-color-white)",
                borderRadius: "var(--bc-border-radius-md)",
              }}
            >
              Live Map →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

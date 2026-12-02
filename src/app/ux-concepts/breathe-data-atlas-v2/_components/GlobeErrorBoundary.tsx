'use client'

/**
 * GlobeErrorBoundary.tsx — keeps the cover standing if the WebGL globe throws (v2, spec section 1).
 *
 * Purpose
 *   v1 shipped an intermittent crash: a null globe ref dereferenced in `stopTurning` blanked the
 *   whole page with Next's "Application error". The null guard in AtlasGlobe fixes that case; this
 *   boundary is the backstop for any future globe failure (WebGL context loss, a globe.gl error in
 *   render or in a lifecycle method). On an error it renders nothing in the globe's place, so the
 *   wordmark, controls, framing line and city browser stay usable.
 *
 *   React error boundaries must be class components; there is no hook equivalent.
 *
 * Key exports: GlobeErrorBoundary
 * External dependencies: react.
 */

import { Component } from 'react'
import type { ReactNode } from 'react'

type GlobeErrorBoundaryProps = {
  /** The globe subtree to protect. */
  children: ReactNode
}

type GlobeErrorBoundaryState = {
  /** True once the globe subtree has thrown; the globe is then left out for this page view. */
  failed: boolean
}

/** Renders its children until they throw, then renders nothing in their place. */
export class GlobeErrorBoundary extends Component<GlobeErrorBoundaryProps, GlobeErrorBoundaryState> {
  state: GlobeErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): GlobeErrorBoundaryState {
    return { failed: true }
  }

  render(): ReactNode {
    if (this.state.failed) return null
    return this.props.children
  }
}

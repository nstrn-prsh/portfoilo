/**
 * Journey state — scroll drives the character's position along a spline.
 *
 * Design notes:
 * - Raw scroll progress lives in a mutable ref updated by native listeners
 *   (never React state — avoids re-render storms at 60fps).
 * - Zustand holds only low-frequency values the UI actually reacts to
 *   (active area, open panel). The 3D scene reads progress from the ref.
 */

import { create } from 'zustand'
import type { AreaId } from '@/data/world'

/** Mutable, non-reactive progress channel shared between DOM and R3F. */
export const journey = {
  /** 0 → 1 across the whole world. Written by scroll, read in useFrame. */
  target: 0,
  /** Smoothed value used by camera/character (lerped toward target). */
  current: 0,
}

/** Mutable audio volume channel — read every frame by AmbientSounds. */
export const audioChannel = {
  /** 0 → 1 master volume. */
  volume: 0.5,
  /** Muted flag. */
  muted: false,
}

export function setJourneyTarget(t: number) {
  journey.target = Math.min(1, Math.max(0, t))
}

interface JourneyUIState {
  activeArea: AreaId
  openPanelId: string | null
  quality: 'high' | 'low'
  prefersReducedMotion: boolean
  /** Landing flow: CV gate is shown first; `started` becomes true forever after
   *  the first "Let's Explore My World" (the world stays mounted behind the gate). */
  started: boolean
  cvOpen: boolean
  /** Sound controls (low-frequency — only changes on user interaction). */
  soundMuted: boolean
  soundVolume: number
  soundMenuOpen: boolean
  setActiveArea: (area: AreaId) => void
  openPanel: (id: string | null) => void
  setQuality: (q: 'high' | 'low') => void
  setPrefersReducedMotion: (v: boolean) => void
  start: () => void
  setCvOpen: (v: boolean) => void
  toggleMute: () => void
  setVolume: (v: number) => void
  setSoundMenuOpen: (v: boolean) => void
}

export const useJourneyUI = create<JourneyUIState>((set) => ({
  activeArea: 'welcome',
  openPanelId: null,
  quality: 'high',
  prefersReducedMotion: false,
  started: false,
  cvOpen: true,
  soundMuted: false,
  soundVolume: 0.5,
  soundMenuOpen: false,
  setActiveArea: (activeArea) => set({ activeArea }),
  openPanel: (openPanelId) => set({ openPanelId }),
  setQuality: (quality) => set({ quality }),
  setPrefersReducedMotion: (prefersReducedMotion) => set({ prefersReducedMotion }),
  start: () => set({ started: true, cvOpen: false }),
  setCvOpen: (cvOpen) => set({ cvOpen }),
  toggleMute: () =>
    set((s) => {
      const muted = !s.soundMuted
      audioChannel.muted = muted
      return { soundMuted: muted }
    }),
  setVolume: (v) => {
    const clamped = Math.min(1, Math.max(0, v))
    audioChannel.volume = clamped
    set({ soundVolume: clamped })
  },
  setSoundMenuOpen: (soundMenuOpen) => set({ soundMenuOpen }),
}))
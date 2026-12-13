/**
 * World layout — single source of truth for where every area lives in 3D space.
 * The path spline, camera path, character waypoints and DOM scroll mapping
 * are ALL derived from this file, so they can never drift apart.
 *
 * IMPORTANT: the walk spline is strictly Y=0 (terrain is flat-topped at y=0
 * everywhere; elevation is visual only via mound geometry). Camera offsets
 * MAY vary in Y.
 */

import { CatmullRomCurve3, Vector3 } from 'three'

export interface AreaLayout {
  id: string
  /** Where the character stands when this area is "active". Always y=0. */
  stop: Vector3
  /** Where the camera looks from when this area is active. */
  cameraOffset: Vector3
}

/**
 * Journey path — the seven stops, in order. The character walks this spline
 * as scroll progress moves 0 → 1. Deliberately serpentine so each area gets
 * its own sight-line and the world feels bigger than it is.
 */
export const STOPS: AreaLayout[] = [
  // 0 — Welcome / harbor pier
  { id: 'welcome', stop: new Vector3(0, 0, 0), cameraOffset: new Vector3(0, 5.5, 10) },
  // 1 — Skills & technologies (islands to the NE)
  { id: 'skills', stop: new Vector3(18, 0, -14), cameraOffset: new Vector3(-5, 6.5, 9) },
  // 2 — Avihang healthtech harbour (NW)
  { id: 'avihang', stop: new Vector3(-16, 0, -30), cameraOffset: new Vector3(-8, 6.5, 10) },
  // 3 — TATA fintech district (E, city block)
  { id: 'tata', stop: new Vector3(22, 0, -44), cameraOffset: new Vector3(7, 8, 13) },
  // 4 — Freelance cove (SW, small beach)
  { id: 'freelance', stop: new Vector3(-10, 0, -60), cameraOffset: new Vector3(5, 5.5, 10) },
  // 5 — Achievements lighthouse (N)
  { id: 'achievements', stop: new Vector3(8, 0, -80), cameraOffset: new Vector3(-5, 7.5, 12) },
  // 6 — Contact final pier (far N)
  { id: 'contact', stop: new Vector3(0, 0, -96), cameraOffset: new Vector3(0, 5.5, 11) },
]

/** Smooth spline through all stops — the character's walking path. */
export const pathCurve = new CatmullRomCurve3(
  STOPS.map((s) => s.stop.clone().setY(0)),
  false,
  'catmullrom',
  0.25,
)

/** Camera glide path — slightly different curve so shots vary between stops. */
const cameraCurvePoints = STOPS.map((s) =>
  s.stop.clone().add(s.cameraOffset),
)
export const cameraCurve = new CatmullRomCurve3(
  cameraCurvePoints,
  false,
  'catmullrom',
  0.25,
)

/** Scrollable document height per area — tuned for comfortable pacing. */
export const SCROLL_VH_PER_AREA = 130 // viewport heights of scroll per segment

export function totalScrollHeightVh() {
  return SCROLL_VH_PER_AREA * (STOPS.length - 1) + 100
}

/** Map a scroll offset (px) to journey progress 0..1. */
export function scrollToProgress(scrollY: number, scrollRangePx: number) {
  return Math.min(1, Math.max(0, scrollY / scrollRangePx))
}

/** Which area is closest to a given progress value (for nav highlighting). */
export function areaAtProgress(progress: number): string {
  const idx = Math.round(progress * (STOPS.length - 1))
  return STOPS[Math.min(STOPS.length - 1, Math.max(0, idx))].id
}
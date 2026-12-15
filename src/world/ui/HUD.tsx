/**
 * HUD — minimal overlay: name chip, nav dots, scroll hint, area caption.
 * Kept deliberately sparse; the world is the interface.
 */

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, MousePointer2, ChevronDown, Volume2, VolumeX, Printer } from 'lucide-react'
import { useJourneyUI, setJourneyTarget, journey } from '@/store/journey'
import { goToArea } from '@/hooks/useScrollJourney'
import { areas } from '@/data/world'
import { areaAtProgress } from '@/world/layout'
import type { AreaId } from '@/data/world'

export function HUD() {
  const activeArea = useJourneyUI((s) => s.activeArea)
  const openPanel = useJourneyUI((s) => s.openPanel)
  const setCvOpen = useJourneyUI((s) => s.setCvOpen)
  const soundMuted = useJourneyUI((s) => s.soundMuted)
  const soundVolume = useJourneyUI((s) => s.soundVolume)
  const toggleMute = useJourneyUI((s) => s.toggleMute)
  const setVolume = useJourneyUI((s) => s.setVolume)
  const [showHint, setShowHint] = useState(true)

  const setActiveArea = useJourneyUI((s) => s.setActiveArea)
  const lastMobileArea = useRef<AreaId>('welcome')

  // Mobile arrow movement: hold to advance/reverse journey progress
  const moveInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const stopMove = useCallback(() => {
    if (moveInterval.current) {
      clearInterval(moveInterval.current)
      moveInterval.current = null
    }
  }, [])
  const startMove = useCallback((direction: 1 | -1) => {
    stopMove()
    moveInterval.current = setInterval(() => {
      setJourneyTarget(journey.target + direction * 0.002)
      const area = areaAtProgress(journey.target) as AreaId
      if (area !== lastMobileArea.current) {
        lastMobileArea.current = area
        setActiveArea(area)
      }
    }, 16)
  }, [stopMove, setActiveArea])
  useEffect(() => () => stopMove(), [stopMove])

  const activeIndex = areas.findIndex((a) => a.id === activeArea)
  const active = areas[activeIndex]

  // Hide the scroll hint after the first meaningful scroll.
  useEffect(() => {
    const hide = () => setShowHint(false)
    window.addEventListener('wheel', hide, { once: true, passive: true })
    window.addEventListener('touchmove', hide, { once: true, passive: true })
    return () => {
      window.removeEventListener('wheel', hide)
      window.removeEventListener('touchmove', hide)
    }
  }, [])

  return (
    <>
      {/* Top-left identity chip */}
      <div className="fixed top-3 left-3 z-30 pointer-events-none select-none sm:top-4 sm:left-4">
        <div className="rounded-xl bg-slate-900/60 backdrop-blur-md border border-white/10 px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="text-[13px] sm:text-sm font-semibold text-white leading-tight">Nastaran Poursharif</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400"> MERN Stack Developer </div>
        </div>
      </div>

      {/* Top-right: back to the CV + print */}
      <div className="fixed top-3 right-3 z-30 flex items-center gap-2 sm:top-4 sm:right-4">
        <a
          href="/Nastaran_Poursharif_mern_CV.pdf"
          download
          className="flex items-center gap-1.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-2.5 py-2 text-[12px] text-slate-200 transition-colors hover:bg-slate-900/80 hover:text-white"
          aria-label="Download CV"
        >
          <Printer className="h-3.5 w-3.5 text-teal-300" aria-hidden />
        </a>
        <button
          onClick={() => setCvOpen(true)}
          className="flex items-center gap-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-3 py-2 text-[12px] text-slate-200 transition-colors hover:bg-slate-900/80 hover:text-white sm:px-3.5 sm:py-2"
        >
          <FileText className="h-3.5 w-3.5 text-teal-300" aria-hidden />
          View CV
        </button>
      </div>

      {/* Right-side nav dots */}
      <nav
        aria-label="Journey sections"
        className="fixed right-3 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2"
      >
        {areas.map((a, i) => (
          <button
            key={a.id}
            onClick={(e) => {
              // On mobile, dots are indicators only — no navigation
              if (window.innerWidth < 640) {
                e.preventDefault()
                return
              }
              goToArea(i)
            }}
            aria-label={`Go to ${a.navLabel}`}
            aria-current={i === activeIndex ? 'true' : undefined}
            className="group relative flex items-center justify-end py-1 pl-2"
          >
            <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-md bg-slate-900/85 px-2.5 py-1 text-[11px] text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity border border-white/15 shadow-lg hidden sm:block">
              {a.navLabel}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 border ${
                i === activeIndex
                  ? 'w-3 h-3 bg-teal-300 border-teal-200/60 shadow-[0_0_12px_rgba(94,234,212,0.9)]'
                  : 'w-2 h-2 bg-white/40 border-white/20 group-hover:bg-white/70'
              } ${
                i === activeIndex
                  ? 'animate-pulse sm:animate-none'
                  : ''
              }`}
            />
          </button>
        ))}
      </nav>

      {/* Bottom-center area caption */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none select-none text-center">
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            >
              <div className="text-[11px] uppercase tracking-[0.2em] text-teal-200/80">
                {String(activeIndex + 1).padStart(2, '0')} / {String(areas.length).padStart(2, '0')}
              </div>
              <div className="text-lg sm:text-xl font-semibold text-white drop-shadow">{active.title}</div>
              <div className="text-xs text-slate-300/90">{active.subtitle}</div>
              {activeIndex === 0 && (
                <button
                  onClick={() => openPanel('welcome')}
                  className="pointer-events-auto mt-2 text-[12px] text-sky-200 underline-offset-4 hover:underline"
                >
                  About me →
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scroll hint — desktop only */}
      <AnimatePresence>
        {showHint && activeIndex === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="hidden sm:flex fixed bottom-6 right-6 z-30 pointer-events-none items-center gap-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-3.5 py-2"
          >
            <MousePointer2 className="w-3.5 h-3.5 text-teal-300" />
            <span className="text-[12px] text-slate-200">Scroll to explore</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.4 }}
            >
              <ChevronDown className="w-3.5 h-3.5 text-teal-300" />
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sound controls — left-center on all viewports */}
      <div className="fixed z-30 top-1/2 -translate-y-1/2 left-3 sm:left-4">
        {/* Mobile: no background, volume on top + arrows below */}
        <div className="sm:hidden flex flex-col items-center gap-12">
          {/* Volume — vertical slider, no background */}
          <div className="flex flex-col items-center">
            <button onClick={toggleMute} className="mb-1">
              {soundMuted ? (
                <VolumeX className="h-4 w-4 text-red-300" />
              ) : (
                <Volume2 className="h-4 w-4 text-teal-300" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={soundVolume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              disabled={soundMuted}
              className={`w-5 h-20 appearance-none bg-white/20 cursor-pointer touch-manipulation rounded-full
                [writing-mode:vertical-lr] [direction:rtl]
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-400
                [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(94,234,212,0.5)]
                [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4
                [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-teal-400 [&::-moz-range-thumb]:border-0
                [&::-moz-range-track]:bg-white/20 [&::-moz-range-track]:rounded-full
                ${soundMuted ? 'opacity-35 pointer-events-none' : ''}`}
            />
            <span className="text-[9px] text-white/50 tabular-nums mt-0.5">
              {Math.round(soundVolume * 100)}%
            </span>
          </div>
          {/* Up / Down arrows — advance/reverse journey progress on mobile */}
          <div className="flex flex-col items-center gap-1">
            <button
              onTouchStart={(e) => { e.preventDefault(); startMove(1) }}
              onTouchEnd={(e) => { e.preventDefault(); stopMove() }}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900/50 border border-white/20 text-white active:bg-teal-500/30 active:text-teal-200 active:scale-95 transition-all"
            >
              <ChevronDown className="w-6 h-6 rotate-180" />
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); startMove(-1) }}
              onTouchEnd={(e) => { e.preventDefault(); stopMove() }}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900/50 border border-white/20 text-white active:bg-teal-500/30 active:text-teal-200 active:scale-95 transition-all"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Desktop: same vertical slider style as mobile */}
        <div className="hidden sm:flex flex-col items-center">
          {/* Volume — vertical slider, no background */}
          <div className="flex flex-col items-center">
            <button onClick={toggleMute} className="mb-1">
              {soundMuted ? (
                <VolumeX className="h-4 w-4 text-red-300" />
              ) : (
                <Volume2 className="h-4 w-4 text-teal-300" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={soundVolume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              disabled={soundMuted}
              className={`w-5 h-20 appearance-none bg-white/20 cursor-pointer rounded-full
                [writing-mode:vertical-lr] [direction:rtl]
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-400
                [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(94,234,212,0.5)]
                [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4
                [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-teal-400 [&::-moz-range-thumb]:border-0
                [&::-moz-range-track]:bg-white/20 [&::-moz-range-track]:rounded-full
                ${soundMuted ? 'opacity-35 pointer-events-none' : ''}`}
            />
            <span className="text-[9px] text-white/50 tabular-nums mt-0.5">
              {Math.round(soundVolume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
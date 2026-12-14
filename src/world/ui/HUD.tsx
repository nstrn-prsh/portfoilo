/**
 * HUD — minimal overlay: name chip, nav dots, scroll hint, area caption.
 * Kept deliberately sparse; the world is the interface.
 */

'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, MousePointer2, ChevronDown, Volume2, VolumeX } from 'lucide-react'
import { useJourneyUI } from '@/store/journey'
import { goToArea } from '@/hooks/useScrollJourney'
import { areas } from '@/data/world'

export function HUD() {
  const activeArea = useJourneyUI((s) => s.activeArea)
  const openPanel = useJourneyUI((s) => s.openPanel)
  const setCvOpen = useJourneyUI((s) => s.setCvOpen)
  const soundMuted = useJourneyUI((s) => s.soundMuted)
  const soundVolume = useJourneyUI((s) => s.soundVolume)
  const toggleMute = useJourneyUI((s) => s.toggleMute)
  const setVolume = useJourneyUI((s) => s.setVolume)
  const [showHint, setShowHint] = useState(true)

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
          <div className="text-[10px] sm:text-[11px] text-slate-400">  Frontend Developer</div>
        </div>
      </div>

      {/* Top-right: back to the CV */}
      <button
        onClick={() => setCvOpen(true)}
        className="fixed top-3 right-3 z-30 flex items-center gap-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-3 py-2 text-[12px] text-slate-200 transition-colors hover:bg-slate-900/80 hover:text-white sm:top-4 sm:right-4 sm:px-3.5 sm:py-2"
      >
        <FileText className="h-3.5 w-3.5 text-teal-300" aria-hidden />
        View CV
      </button>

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
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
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

      {/* Scroll hint — also shown on mobile, lifted above the caption there */}
      <AnimatePresence>
        {showHint && activeIndex === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-24 right-4 z-30 pointer-events-none flex items-center gap-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-3 py-2 sm:bottom-6 sm:right-6 sm:px-3.5"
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

      {/* Sound controls — bottom-left on mobile, left-center on desktop */}
      <div className="fixed z-30 bottom-16 left-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:left-4">
        <div className="flex flex-row sm:flex-col items-center sm:items-stretch gap-2 sm:gap-0 rounded-xl bg-slate-900/70 backdrop-blur-md border border-white/10 px-3 py-2 sm:py-3 sm:w-[150px]">
          {/* Header + mute — inline on mobile, stacked on desktop */}
          <button
            onClick={toggleMute}
            className="flex items-center gap-2 sm:mb-2.5"
          >
            {soundMuted ? (
              <VolumeX className="h-4 w-4 text-red-300 flex-shrink-0" />
            ) : (
              <Volume2 className="h-4 w-4 text-teal-300 flex-shrink-0" />
            )}
            <div
              className={`relative w-8 h-[18px] rounded-full transition-colors flex-shrink-0 ${
                soundMuted ? 'bg-slate-600' : 'bg-teal-500'
              }`}
            >
              <div
                className={`absolute top-[2px] w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                  soundMuted ? 'left-[2px]' : 'left-[18px]'
                }`}
              />
            </div>
            <span className="hidden sm:inline text-[10px] text-slate-400">
              {soundMuted ? 'Off' : 'On'}
            </span>
          </button>

          {/* Volume — horizontal on mobile, below on desktop */}
          <div className={`flex items-center gap-2 sm:gap-0 sm:block ${soundMuted ? 'opacity-35 pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between mb-0 sm:mb-1">
              <span className="hidden sm:inline text-[10px] text-slate-400">Vol</span>
              <span className="text-[10px] text-slate-300 tabular-nums hidden sm:inline">
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={soundVolume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 sm:w-full h-2 rounded-full appearance-none bg-slate-700 cursor-pointer touch-manipulation
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-400
                [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(94,234,212,0.5)]
                [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4
                [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-teal-400 [&::-moz-range-thumb]:border-0"
            />
          </div>
        </div>
      </div>
    </>
  )
}
/**
 * LoadingScreen — coastal-styled preloader with real asset progress.
 * Renders over the canvas until the 3D scene reports ready, then fades out.
 */

'use client'

import { motion } from 'framer-motion'
import { useProgress } from '@react-three/drei'

export function LoadingScreen({ done }: { done: boolean }) {
  const { progress, active } = useProgress()
  const pct = active ? Math.round(progress) : 100

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50"
      initial={{ opacity: 1 }}
      animate={{ opacity: done ? 0 : 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{ pointerEvents: done ? 'none' : 'auto' }}
      aria-hidden={done}
    >
      {/* little boat */}
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [0, -2, 0] }}
        transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        className="mb-6 text-5xl select-none"
        aria-hidden
      >
        ⛵
      </motion.div>

      <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">
        Nastaran Poursharif
      </h1>
      <p className="mt-1 text-sm text-slate-500">preparing the islands…</p>

      <div className="mt-6 w-56 h-1.5 rounded-full bg-slate-300/60 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-teal-400 to-sky-500"
          animate={{ width: `${pct}%` }}
          transition={{ ease: 'easeOut', duration: 0.3 }}
        />
      </div>
      <div className="mt-2 text-xs font-mono text-slate-500">{pct}%</div>
    </motion.div>
  )
}
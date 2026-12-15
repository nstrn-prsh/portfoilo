/**
 * AmbientSounds — procedural area soundscapes via Web Audio API.
 *
 * • Duck quacks: in the skills area (t ≈ 0.08–0.25).
 * • Wind: steady gusting breeze in avihang (t ≈ 0.25–0.42).
 * • Kids playing: giggles & laughter in the TATA district (t ≈ 0.42–0.58).
 * • Birds: randomised chirp bursts in the freelance meadow (t ≈ 0.58–0.76).
 * • Rain: white-noise hiss + rumble in Education & Awards (t ≈ 0.74–0.94).
 *
 * All synthesis is inline — no external audio assets.
 */

'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { journey, audioChannel } from '@/store/journey'

// ── progress windows (generous fade zones for smooth transitions) ──────────
const DUCK_IN = 0.08
const DUCK_OUT = 0.25
const WIND_IN = 0.25
const WIND_OUT = 0.42
const HAPPY_IN = 0.42
const HAPPY_OUT = 0.58
const BIRD_IN = 0.56
const BIRD_OUT = 0.76
const RAIN_IN = 0.74
const RAIN_OUT = 0.94

/** Compute a smooth fade volume for a progress window. */
function windowVolume(t: number, lo: number, hi: number): number {
  if (t < lo || t > hi) return 0
  const fadeZone = (hi - lo) * 0.25
  if (t < lo + fadeZone) return MathUtils.smoothstep(t, lo, lo + fadeZone)
  if (t > hi - fadeZone) return 1 - MathUtils.smoothstep(t, hi - fadeZone, hi)
  return 1
}

// ── helpers ────────────────────────────────────────────────────────────────

function makeNoiseBuffer(ctx: AudioContext, duration = 2): AudioBuffer {
  const length = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.8
  }
  return buffer
}

// ── component ──────────────────────────────────────────────────────────────

export function AmbientSounds() {
  const ctxRef = useRef<AudioContext | null>(null)
  const initialised = useRef(false)

  // Layer gains
  const duckGain = useRef<GainNode | null>(null)
  const windGain = useRef<GainNode | null>(null)
  const happyGain = useRef<GainNode | null>(null)
  const birdGain = useRef<GainNode | null>(null)
  const rainGain = useRef<GainNode | null>(null)

  // Persistent sources
  const rainNoise = useRef<AudioBufferSourceNode | null>(null)
  const windSource = useRef<AudioBufferSourceNode | null>(null)

  // Chirp / quack / chime scheduling timers
  const duckTimer = useRef(0)
  const happyTimer = useRef(0)
  const birdTimer = useRef(0)

  function ensureCtx(): AudioContext | null {
    if (ctxRef.current) return ctxRef.current
    try {
      ctxRef.current = new AudioContext()
    } catch {
      return null
    }
    return ctxRef.current
  }

  // ── Rain ────────────────────────────────────────────────────────────────
  function startRain(ctx: AudioContext) {
    if (rainNoise.current) return
    const noise = ctx.createBufferSource()
    noise.buffer = makeNoiseBuffer(ctx, 3)
    noise.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 3000
    filter.Q.value = 0.6
    const rumble = ctx.createOscillator()
    rumble.type = 'sine'
    rumble.frequency.value = 60
    const rumbleGain = ctx.createGain()
    rumbleGain.gain.value = 0.04
    rumble.connect(rumbleGain)
    const gain = ctx.createGain()
    gain.gain.value = 0
    noise.connect(filter)
    filter.connect(gain)
    rumbleGain.connect(gain)
    gain.connect(ctx.destination)
    noise.start()
    rumble.start()
    rainNoise.current = noise
    rainGain.current = gain
  }

  // ── Wind (continuous filtered noise, LFO-modulated) ────────────────────
  function startWind(ctx: AudioContext) {
    if (windSource.current) return
    const noise = ctx.createBufferSource()
    noise.buffer = makeNoiseBuffer(ctx, 4)
    noise.loop = true
    // Low-pass for a wind "hiss" texture
    const lpf = ctx.createBiquadFilter()
    lpf.type = 'lowpass'
    lpf.frequency.value = 600
    lpf.Q.value = 1.5
    // Slow LFO to modulate the filter for gusting effect
    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.15 // ~6 second gust cycle
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 300 // sweep ±300 Hz around 600
    lfo.connect(lfoGain)
    lfoGain.connect(lpf.frequency)
    const gain = ctx.createGain()
    gain.gain.value = 0
    noise.connect(lpf)
    lpf.connect(gain)
    gain.connect(ctx.destination)
    noise.start()
    lfo.start()
    windSource.current = noise
    windGain.current = gain
  }

  // ── Duck quack (one-shot) ──────────────────────────────────────────────
  function playDuckQuack(ctx: AudioContext) {
    if (!duckGain.current) return
    const now = ctx.currentTime
    // Two quacks in sequence
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.18
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sawtooth'
      // Quack: frequency drops then rises slightly
      osc.frequency.setValueAtTime(450, start)
      osc.frequency.exponentialRampToValueAtTime(250, start + 0.06)
      osc.frequency.exponentialRampToValueAtTime(350, start + 0.12)
      g.gain.setValueAtTime(0.07, start)
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.14)
      osc.connect(g)
      g.connect(duckGain.current)
      osc.start(start)
      osc.stop(start + 0.16)
    }
  }

  // ── Happy kids playing (one-shot giggles & laughter) ─────────────────────
  function playKidsPlaying(ctx: AudioContext) {
    if (!happyGain.current) return
    const now = ctx.currentTime

    // A kid "giggle": rapid frequency-modulated warble in a child-like range
    // (800–1400 Hz), with a breathy quality from mixing sine + slight noise
    function giggle(startTime: number, baseFreq: number, duration: number) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      // Warble: rapid frequency oscillation mimics a giggle
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(baseFreq, startTime)
      // Quick up-down wobbles
      const wobbles = 3 + Math.floor(Math.random() * 4)
      for (let w = 0; w < wobbles; w++) {
        const t = startTime + (w / wobbles) * duration
        const f = baseFreq * (0.85 + Math.random() * 0.3)
        osc.frequency.linearRampToValueAtTime(f, t + duration / wobbles)
      }
      g.gain.setValueAtTime(0, startTime)
      g.gain.linearRampToValueAtTime(0.045, startTime + 0.02)
      g.gain.setValueAtTime(0.045, startTime + duration - 0.03)
      g.gain.exponentialRampToValueAtTime(0.001, startTime + duration)
      osc.connect(g)
      g.connect(happyGain.current!)
      osc.start(startTime)
      osc.stop(startTime + duration + 0.01)
    }

    // A short "laugh burst" — deeper, more rhythmic, like "ha-ha-ha"
    function laughBurst(startTime: number) {
      const haCount = 2 + Math.floor(Math.random() * 3) // 2–4 "ha"s
      for (let i = 0; i < haCount; i++) {
        const t = startTime + i * 0.15
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'triangle'
        // "Ha" sound: starts mid, drops slightly — like a percussive exhale
        const base = 600 + Math.random() * 300
        osc.frequency.setValueAtTime(base, t)
        osc.frequency.exponentialRampToValueAtTime(base * 0.7, t + 0.08)
        g.gain.setValueAtTime(0.05, t)
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
        osc.connect(g)
        g.connect(happyGain.current!)
        osc.start(t)
        osc.stop(t + 0.12)
      }
    }

    // Randomly choose: giggle, laugh, or a mix
    const roll = Math.random()
    if (roll < 0.4) {
      // Single giggle from one "child"
      giggle(now, 900 + Math.random() * 400, 0.25 + Math.random() * 0.2)
    } else if (roll < 0.7) {
      // Laugh burst from one "child"
      laughBurst(now)
    } else {
      // Two "children" — staggered giggles at different pitches
      giggle(now, 850 + Math.random() * 200, 0.2 + Math.random() * 0.15)
      giggle(now + 0.3 + Math.random() * 0.2, 1100 + Math.random() * 300, 0.2 + Math.random() * 0.15)
    }
  }

  // ── Bird chirp (one-shot) ──────────────────────────────────────────────
  function scheduleBirdChirp(ctx: AudioContext) {
    if (!birdGain.current) return
    const now = ctx.currentTime
    const chirpCount = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < chirpCount; i++) {
      const start = now + i * (0.06 + Math.random() * 0.08)
      const freq = 1800 + Math.random() * 2200
      const dur = 0.04 + Math.random() * 0.06
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      osc.frequency.exponentialRampToValueAtTime(freq * (0.6 + Math.random() * 0.8), start + dur)
      g.gain.setValueAtTime(0.06, start)
      g.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.02)
      osc.connect(g)
      g.connect(birdGain.current)
      osc.start(start)
      osc.stop(start + dur + 0.03)
    }
  }

  // ── Start all layers ───────────────────────────────────────────────────
  function startAll(ctx: AudioContext) {
    startRain(ctx)
    startWind(ctx)

    // Create silent gain nodes for one-shot layers
    if (!duckGain.current) {
      const g = ctx.createGain()
      g.gain.value = 0
      g.connect(ctx.destination)
      duckGain.current = g
    }
    if (!happyGain.current) {
      const g = ctx.createGain()
      g.gain.value = 0
      g.connect(ctx.destination)
      happyGain.current = g
    }
    if (!birdGain.current) {
      const g = ctx.createGain()
      g.gain.value = 0
      g.connect(ctx.destination)
      birdGain.current = g
    }
  }

  // ── Init on first user gesture ─────────────────────────────────────────
  useEffect(() => {
    const init = () => {
      const ctx = ensureCtx()
      if (!ctx || initialised.current) return
      initialised.current = true
      startAll(ctx)
      window.removeEventListener('scroll', init)
      window.removeEventListener('click', init)
      window.removeEventListener('touchstart', init)
    }
    window.addEventListener('scroll', init, { once: false, passive: true })
    window.addEventListener('click', init, { once: false })
    window.addEventListener('touchstart', init, { once: false, passive: true })
    return () => {
      window.removeEventListener('scroll', init)
      window.removeEventListener('click', init)
      window.removeEventListener('touchstart', init)
    }
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      rainNoise.current?.stop()
      windSource.current?.stop()
      ctxRef.current?.close()
    }
  }, [])

  // ── Per-frame volume + scheduling ──────────────────────────────────────
  useFrame((_, delta) => {
    const ctx = ctxRef.current
    if (!ctx || !initialised.current) return
    if (ctx.state === 'suspended') ctx.resume()

    const t = MathUtils.clamp(journey.current, 0, 1)
    const master = audioChannel.muted ? 0 : audioChannel.volume

    // ── Duck (skills area) ──
    if (duckGain.current) {
      const vol = windowVolume(t, DUCK_IN, DUCK_OUT)
      duckGain.current.gain.value = MathUtils.lerp(duckGain.current.gain.value, vol * 0.12 * master, 0.06)
      if (vol > 0.05) {
        duckTimer.current += delta
        if (duckTimer.current > 1.5 + Math.random() * 3) {
          playDuckQuack(ctx)
          duckTimer.current = 0
        }
      }
    }

    // ── Wind (avihang area) ──
    if (windGain.current) {
      const vol = windowVolume(t, WIND_IN, WIND_OUT)
      windGain.current.gain.value = MathUtils.lerp(windGain.current.gain.value, vol * 0.1 * master, 0.06)
    }

    // ── Kids playing (TATA area) ──
    if (happyGain.current) {
      const vol = windowVolume(t, HAPPY_IN, HAPPY_OUT)
      happyGain.current.gain.value = MathUtils.lerp(happyGain.current.gain.value, vol * 0.1 * master, 0.06)
      if (vol > 0.05) {
        happyTimer.current += delta
        if (happyTimer.current > 1.5 + Math.random() * 3) {
          playKidsPlaying(ctx)
          happyTimer.current = 0
        }
      }
    }

    // ── Birds (freelance area) ──
    if (birdGain.current) {
      const vol = windowVolume(t, BIRD_IN, BIRD_OUT)
      birdGain.current.gain.value = MathUtils.lerp(birdGain.current.gain.value, vol * 0.15 * master, 0.06)
      if (vol > 0.05) {
        birdTimer.current += delta
        if (birdTimer.current > 0.8 + Math.random() * 2.2) {
          scheduleBirdChirp(ctx)
          birdTimer.current = 0
        }
      }
    }

    // ── Rain (achievements area) ──
    if (rainGain.current) {
      const vol = windowVolume(t, RAIN_IN, RAIN_OUT)
      rainGain.current.gain.value = MathUtils.lerp(rainGain.current.gain.value, vol * 0.12 * master, 0.08)
    }
  })

  return null
}
/* =========================================================
   Sound: all music and effects are made in code with the
   Web Audio API, so there are no sound files to go missing.
   To use real recordings later, replace the functions in `sfx`.
   ========================================================= */

const MUTE_KEY = 'escape-the-school:muted'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let musicGain: GainNode | null = null
let musicTimer: number | null = null
let muted = readMuted()
const listeners = new Set<(m: boolean) => void>()

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.6
    master.connect(ctx.destination)
    musicGain = ctx.createGain()
    musicGain.gain.value = 0.22
    musicGain.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, dest?: AudioNode) {
  const c = ensure()
  if (!c || !master) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  g.gain.setValueAtTime(0.0001, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(dest ?? master)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.05)
}

function noise(start: number, dur: number, vol = 0.2, filterFreq = 1200) {
  const c = ensure()
  if (!c || !master) return
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = filterFreq
  const g = c.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(master)
  src.start(c.currentTime + start)
}

export const sfx = {
  click: () => tone(660, 0, 0.06, 'square', 0.08),
  step: () => noise(0, 0.05, 0.12, 500),
  correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.22)),
  wrong: () => {
    tone(196, 0, 0.18, 'sawtooth', 0.12)
    tone(185, 0.16, 0.28, 'sawtooth', 0.12)
  },
  hint: () => [880, 1175].forEach((f, i) => tone(f, i * 0.06, 0.18, 'sine', 0.15)),
  locked: () => {
    noise(0, 0.08, 0.35, 2400)
    noise(0.1, 0.08, 0.35, 2000)
    tone(110, 0, 0.2, 'square', 0.06)
  },
  unlock: () => {
    noise(0, 0.06, 0.3, 3000)
    tone(392, 0.08, 0.2, 'triangle', 0.2)
    tone(784, 0.18, 0.35, 'triangle', 0.2)
  },
  door: () => {
    tone(140, 0, 0.5, 'sawtooth', 0.04)
    tone(170, 0.1, 0.4, 'sawtooth', 0.03)
  },
  kevin: () => {
    // a silly, suspenseful "dun-dun-DUNN"
    tone(147, 0, 0.22, 'sawtooth', 0.18)
    tone(139, 0.25, 0.22, 'sawtooth', 0.18)
    tone(98, 0.5, 0.7, 'sawtooth', 0.22)
  },
  key: () => tone(1200, 0, 0.05, 'square', 0.07),
  digit: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.09, 0.3, 'triangle', 0.2)),
  fanfare: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.22)),
}

/* ---------- Background music: a sneaky minor-key loop ---------- */
const BASS = [110, 110, 131, 110, 98, 98, 117, 123]
const BLIPS = [440, 0, 523, 0, 494, 0, 392, 0, 440, 0, 659, 0, 622, 0, 494, 0]

export function startMusic() {
  const c = ensure()
  if (!c || !musicGain || musicTimer !== null) return
  let step = 0
  const beat = 0.32
  const tick = () => {
    const b = BASS[Math.floor(step / 2) % BASS.length]
    if (step % 2 === 0) tone(b, 0, beat * 1.8, 'triangle', 0.5, musicGain!)
    const blip = BLIPS[step % BLIPS.length]
    if (blip) tone(blip, 0.02, beat * 0.7, 'sine', 0.16, musicGain!)
    if (step % 4 === 3) noise(0, 0.03, 0.05, 6000)
    step++
  }
  tick()
  musicTimer = window.setInterval(tick, beat * 1000)
}

export function stopMusic() {
  if (musicTimer !== null) window.clearInterval(musicTimer)
  musicTimer = null
}

export function isMuted() {
  return muted
}

export function setMuted(m: boolean) {
  muted = m
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0')
  } catch {
    /* ignore */
  }
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.05)
  listeners.forEach((fn) => fn(m))
}

export function onMuteChange(fn: (m: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

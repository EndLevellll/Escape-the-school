/* =========================================================
   Sound: all music and effects are made in code with the
   Web Audio API, so there are no sound files to go missing.
   To use real recordings later, replace the functions in `sfx`.

   Music: soft chords with an occasional melody note, in a
   different mood for each part of the game (see MOODS), timed
   on the audio clock so it doesn't stutter. When Mr. Kevin is
   close in the hallways, a quiet heartbeat joins in.
   ========================================================= */

const MUTE_KEY = 'escape-the-school:muted'
const MASTER_VOL = 0.6
const MUSIC_VOL = 0.16

let ctx: AudioContext | null = null
let master: GainNode | null = null
let musicGain: GainNode | null = null
let padFilter: BiquadFilterNode | null = null
let echoIn: GainNode | null = null
// Each mood plays through its own pair of volume knobs, so a mood change can fade the old one out.
let moodPad: GainNode | null = null
let moodMelody: GainNode | null = null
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
    master.gain.value = muted ? 0 : MASTER_VOL
    master.connect(ctx.destination)

    musicGain = ctx.createGain()
    musicGain.gain.value = 0
    musicGain.connect(master)

    // chords go through a soft low-pass so they never sound buzzy
    padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 1100
    padFilter.Q.value = 0.3
    padFilter.connect(musicGain)

    // a little echo for the melody notes
    echoIn = ctx.createGain()
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.38
    const feedback = ctx.createGain()
    feedback.gain.value = 0.28
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    echoIn.connect(musicGain)
    echoIn.connect(delay)
    delay.connect(feedback).connect(delay)
    delay.connect(wet).connect(musicGain)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** One note at an absolute audio-clock time `at`. */
function note(freq: number, at: number, dur: number, opts: { type?: OscillatorType; vol?: number; attack?: number; dest?: AudioNode } = {}) {
  const c = ensure()
  if (!c || !master) return
  const { type = 'sine', vol = 0.3, attack = 0.015, dest = master } = opts
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(dest)
  o.start(at)
  o.stop(at + dur + 0.05)
}

/** A note `start` seconds from now. */
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.3) {
  const c = ensure()
  if (!c) return
  note(freq, c.currentTime + start, dur, { type, vol })
}

function noise(start: number, dur: number, vol = 0.2, filterFreq = 1200, pan = 0) {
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
  src.connect(f).connect(g)
  if (pan && c.createStereoPanner) {
    const p = c.createStereoPanner()
    p.pan.value = Math.max(-1, Math.min(1, pan))
    g.connect(p).connect(master)
  } else g.connect(master)
  src.start(c.currentTime + start)
}

export const sfx = {
  click: () => tone(660, 0, 0.06, 'triangle', 0.06),
  step: () => noise(0, 0.05, 0.1, 500),
  correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.2)),
  // a soft falling "boop", kind enough to hear many times
  wrong: () => {
    tone(330, 0, 0.16, 'sine', 0.16)
    tone(262, 0.13, 0.26, 'sine', 0.14)
  },
  hint: () => [880, 1175].forEach((f, i) => tone(f, i * 0.06, 0.18, 'sine', 0.13)),
  locked: () => {
    noise(0, 0.08, 0.3, 2400)
    noise(0.1, 0.08, 0.3, 2000)
    tone(110, 0, 0.2, 'triangle', 0.08)
  },
  unlock: () => {
    noise(0, 0.06, 0.25, 3000)
    tone(392, 0.08, 0.2, 'triangle', 0.18)
    tone(784, 0.18, 0.35, 'triangle', 0.18)
  },
  door: () => {
    tone(140, 0, 0.5, 'sawtooth', 0.03)
    tone(170, 0.1, 0.4, 'sawtooth', 0.025)
  },
  kevin: () => {
    // a silly, suspenseful "dun-dun-DUNN"
    tone(147, 0, 0.22, 'sawtooth', 0.14)
    tone(139, 0.25, 0.22, 'sawtooth', 0.14)
    tone(98, 0.5, 0.7, 'sawtooth', 0.18)
  },
  /** Mr. Kevin's footstep on the map: louder when close, from his side of the screen. */
  kevinStep: (vol: number, pan: number) => noise(0, 0.07, Math.min(0.32, vol), 320, pan),
  /** Caught! A low "gotcha" stab and a thud. */
  caught: () => {
    noise(0, 0.12, 0.35, 180)
    ;[196, 233, 277].forEach((f) => tone(f, 0.02, 0.5, 'sawtooth', 0.07))
    tone(98, 0.02, 0.7, 'triangle', 0.2)
  },
  /** He walked past your hiding place: a relieved sigh. */
  phew: () => {
    noise(0, 0.5, 0.08, 900)
    tone(660, 0.05, 0.3, 'sine', 0.08)
    tone(494, 0.25, 0.45, 'sine', 0.08)
  },
  /** Pushing into the leaves of a big plant. */
  rustle: () => {
    noise(0, 0.25, 0.1, 2600)
    noise(0.12, 0.3, 0.08, 3400)
  },
  /** Ducking behind a cardboard box: a hollow thump. */
  box: () => {
    noise(0, 0.12, 0.22, 260)
    tone(120, 0, 0.12, 'triangle', 0.1)
  },
  /** Slipping behind a heavy curtain: a soft swish. */
  swish: () => noise(0, 0.4, 0.09, 1500),
  /** The school bell. */
  bell: () => {
    for (let r = 0; r < 6; r++) {
      tone(1568, r * 0.16, 0.5, 'sine', 0.07)
      tone(2349, r * 0.16, 0.35, 'sine', 0.03)
    }
  },
  key: () => tone(1200, 0, 0.05, 'triangle', 0.06),
  digit: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.09, 0.3, 'triangle', 0.18)),
  fanfare: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.2)),
}

/* ---------- Background music ---------- */

export type Mood = 'calm' | 'sneak' | 'tense' | 'chase' | 'win'

interface MoodDef {
  /** Chords (Hz), played one after another. */
  chords: number[][]
  /** Seconds each chord lasts. */
  bar: number
  /** Seconds between possible melody notes, and the chance one plays. */
  step: number
  melodyChance: number
  scale: number[]
  /** Soft bass plucks per chord (0 = none). */
  pulses: number
}

const N = {
  A2: 110, Bb2: 116.5, C3: 130.8, D3: 146.8, E3: 164.8, F3: 174.6, G3: 196, Gs3: 207.7,
  A3: 220, Bb3: 233.1, B3: 246.9, C4: 261.6, Cs4: 277.2, D4: 293.7, E4: 329.6, F4: 349.2,
  A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784,
}

const MOODS: Record<Mood, MoodDef> = {
  // rooms and the start screen: room to think
  calm: {
    chords: [[N.A2, N.E3, N.A3, N.C4], [N.F3 / 2, N.C3, N.A3, N.E4], [N.C3, N.G3, N.C4, N.E4], [N.G3 / 2, N.D3, N.G3, N.B3]],
    bar: 4.8, step: 1.2, melodyChance: 0.3, scale: [N.A4, N.C5, N.D5, N.E5, N.G5], pulses: 0,
  },
  // hallways: quiet, sneaky
  sneak: {
    chords: [[N.A2, N.E3, N.A3, N.C4], [N.A2, N.E3, N.A3, N.C4], [N.D3, N.A3, N.D4, N.F4], [N.E3, N.Gs3, N.B3, N.E4]],
    bar: 3.6, step: 0.9, melodyChance: 0.18, scale: [N.A4, N.C5, N.E5], pulses: 4,
  },
  // the cafeteria and the keypad: he's right there
  tense: {
    chords: [[N.D3, N.A3, N.D4, N.F4], [N.Bb2, N.F3, N.Bb3, N.D4], [N.G3 / 2, N.D3, N.G3, N.Bb3], [N.A2, N.E3, N.A3, N.Cs4]],
    bar: 2.8, step: 0.7, melodyChance: 0.14, scale: [N.D5, N.E5, N.F5], pulses: 4,
  },
  // the yard: run!
  chase: {
    chords: [[N.A2, N.E3, N.A3, N.C4], [N.F3 / 2, N.C3, N.F3, N.A3], [N.G3 / 2, N.D3, N.G3, N.B3], [N.E3 / 2, N.B3 / 2, N.E3, N.Gs3]],
    bar: 1.8, step: 0.225, melodyChance: 0.45, scale: [N.A4, N.C5, N.D5, N.E5], pulses: 8,
  },
  // escape and the report: you did it
  win: {
    chords: [[N.C3, N.G3, N.C4, N.E4], [N.G3 / 2, N.D3, N.G3, N.B3], [N.A2, N.E3, N.A3, N.C4], [N.F3 / 2, N.C3, N.F3, N.A3]],
    bar: 2.6, step: 0.65, melodyChance: 0.5, scale: [N.C5, N.D5, N.E5, N.G5], pulses: 2,
  },
}

let mood: Mood = 'calm'
let danger = 0 // 0–3, from how close Mr. Kevin is (hallways only)
let playing = false
let timer: number | null = null
let nextBar = 0
let nextStep = 0
let nextBeat = 0
let barIndex = 0
const LOOKAHEAD = 1.2 // seconds of music scheduled ahead, so a busy tab doesn't make it stutter

/** New volume knobs for the current mood (fading in), and fade out the old mood's notes. */
function newMoodBus(fadeIn: number) {
  const c = ctx
  if (!c || !padFilter || !echoIn) return
  for (const old of [moodPad, moodMelody]) {
    if (!old) continue
    old.gain.cancelScheduledValues(c.currentTime)
    old.gain.setTargetAtTime(0, c.currentTime, 0.25)
    window.setTimeout(() => old.disconnect(), 2500)
  }
  moodPad = c.createGain()
  moodMelody = c.createGain()
  for (const g of [moodPad, moodMelody]) {
    g.gain.setValueAtTime(0.0001, c.currentTime)
    g.gain.setTargetAtTime(1, c.currentTime, fadeIn)
  }
  moodPad.connect(padFilter)
  moodMelody.connect(echoIn)
}

function schedule() {
  const c = ctx
  if (!c || !padFilter || !echoIn || !musicGain || !moodPad || !moodMelody) return
  const pad = moodPad
  const melody = moodMelody
  const until = c.currentTime + LOOKAHEAD
  // after the tab was asleep, skip ahead instead of playing everything at once
  if (nextBar < c.currentTime - 1) nextBar = c.currentTime + 0.05
  if (nextStep < c.currentTime - 1) nextStep = c.currentTime + 0.05
  const m = MOODS[mood]
  while (nextBar < until) {
    const chord = m.chords[barIndex % m.chords.length]
    chord.forEach((f, i) => {
      // two slightly detuned voices per note make a warm, soft pad
      note(f, nextBar, m.bar + 0.9, { type: 'triangle', vol: i === 0 ? 0.16 : 0.09, attack: 0.7, dest: pad })
      note(f * 1.004, nextBar, m.bar + 0.9, { type: 'sine', vol: 0.06, attack: 0.9, dest: pad })
    })
    for (let p = 0; p < m.pulses; p++) {
      const t = nextBar + (p * m.bar) / m.pulses
      note(p % 2 ? chord[1] : chord[0], t, 0.35, { type: 'triangle', vol: 0.16, attack: 0.01, dest: pad })
    }
    nextBar += m.bar
    barIndex++
  }
  while (nextStep < until) {
    if (Math.random() < m.melodyChance) {
      const f = m.scale[Math.floor(Math.random() * m.scale.length)]
      note(f, nextStep, m.step * 2.2, { type: 'sine', vol: 0.07, attack: 0.02, dest: melody })
    }
    nextStep += m.step
  }
  // a heartbeat when he's close: "lub-dub"
  if (danger >= 2) {
    const gap = danger >= 3 ? 0.72 : 1.05
    if (nextBeat < c.currentTime) nextBeat = c.currentTime + 0.1
    while (nextBeat < until) {
      note(55, nextBeat, 0.22, { type: 'sine', vol: 0.5, attack: 0.01, dest: musicGain })
      note(50, nextBeat + 0.2, 0.2, { type: 'sine', vol: 0.35, attack: 0.01, dest: musicGain })
      // a soft higher thump on top, so laptop speakers (which can't play the low note) still carry it
      note(190, nextBeat, 0.07, { type: 'triangle', vol: 0.22, attack: 0.004, dest: musicGain })
      note(170, nextBeat + 0.2, 0.06, { type: 'triangle', vol: 0.15, attack: 0.004, dest: musicGain })
      nextBeat += gap
    }
  }
}

export function startMusic() {
  const c = ensure()
  if (!c || !musicGain || playing) return
  playing = true
  nextBar = nextStep = c.currentTime + 0.1
  barIndex = 0
  newMoodBus(0.05)
  musicGain.gain.cancelScheduledValues(c.currentTime)
  musicGain.gain.setTargetAtTime(MUSIC_VOL, c.currentTime, 0.6)
  schedule()
  timer = window.setInterval(schedule, 200)
}

export function stopMusic() {
  playing = false
  if (timer !== null) window.clearInterval(timer)
  timer = null
  if (ctx && musicGain) musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
}

/** Switch the music's mood. The new mood starts within half a second. */
export function setMood(m: Mood) {
  if (m === mood) return
  mood = m
  if (ctx && playing) {
    // fade the old mood out (its chords would otherwise ring on under the new one), start the new one soon
    newMoodBus(0.4)
    nextBar = ctx.currentTime + 0.4
    nextStep = ctx.currentTime + 0.4
    barIndex = 0
  }
}

/** How close Mr. Kevin is, 0–3. From 2 up, a heartbeat plays under the music. */
export function setDanger(level: number) {
  danger = level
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
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : MASTER_VOL, ctx.currentTime, 0.05)
  listeners.forEach((fn) => fn(m))
}

export function onMuteChange(fn: (m: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

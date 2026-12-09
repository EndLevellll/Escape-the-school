/* Plays Mr. Kevin's recorded voice clips listed in data/school.ts, if any. */
import { school } from '../data/school'
import { isMuted } from './audio'

let current: HTMLAudioElement | null = null

export function playVoice(kind: keyof typeof school.voice): boolean {
  const clips = school.voice[kind]
  if (!clips.length || isMuted()) return false
  const file = clips[Math.floor(Math.random() * clips.length)]
  current?.pause()
  current = new Audio(`${import.meta.env.BASE_URL}voice/${file}`)
  void current.play().catch(() => {})
  return true
}

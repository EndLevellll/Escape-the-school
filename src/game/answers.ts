/** Turns "  The Peace of Westphalia! " into "peaceofwestphalia". */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
    .trim()
    .replace(/^the\s+/, '')
    // keep decimals distinct: "2.5" must not turn into "25"
    .replace(/(\d)[.,](\d)/g, '$1d$2')
    .replace(/[^a-z0-9]/g, '')
}

/**
 * True when the input matches one of the accepted answers.
 * Numeric answers also accept a unit after the number ("60 km/h", "15cm", "2 mol").
 */
export function isCorrect(input: string, answers: string[]): boolean {
  const clean = normalize(input)
  if (!clean) return false
  return answers.some((a) => {
    const target = normalize(a)
    if (clean === target) return true
    if (/^\d+$/.test(target) && clean.startsWith(target)) {
      return /^[a-z]+$/.test(clean.slice(target.length))
    }
    return false
  })
}

/** A short, specific nudge for a wrong answer. */
export function wrongMessage(input: string, answers: string[], attempt: number): string {
  const wantsNumber = answers.some((a) => /^\d+$/.test(normalize(a)))
  const clean = normalize(input)
  if (!clean) return 'Type an answer first.'
  if (wantsNumber && !/\d/.test(clean)) return 'This one needs a number.'
  if (!wantsNumber && /^\d+$/.test(clean)) return 'This one needs a word, not a number.'
  const lines = [
    'Not quite. Read the question again and have another go.',
    'Still not it. A hint will point you the right way.',
    'Close the gap with a hint: each one gives away a little more.',
  ]
  return lines[Math.min(attempt - 1, lines.length - 1)]
}

/* Motion tokens: every animation in the game uses these values. */
export const durations = { fast: 0.15, normal: 0.3, slow: 0.6, scene: 0.9 }

export const easings = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
}

export const springs = {
  snappy: { type: 'spring', stiffness: 520, damping: 30 } as const,
  gentle: { type: 'spring', stiffness: 220, damping: 24 } as const,
  bouncy: { type: 'spring', stiffness: 320, damping: 12 } as const,
  door: { type: 'spring', stiffness: 90, damping: 14 } as const,
}

export const distance = { sm: 8, md: 16, lg: 32, xl: 64 }

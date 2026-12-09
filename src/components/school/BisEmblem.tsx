/* A simple emblem in Bishkek International School's colours:
   a navy circle with "BIS" and a ring of gold stars. Drawn for the game,
   not the official logo. */
export function BisEmblem({ className = '' }: { className?: string }) {
  const stars = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    return { x: 50 + Math.cos(a) * 42, y: 50 + Math.sin(a) * 42 }
  })
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {stars.map((s, i) => (
        <path
          key={i}
          transform={`translate(${s.x} ${s.y}) scale(0.55)`}
          d="M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8.1 L0 4 L-6.2 8.1 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z"
          fill="#ffc61a"
        />
      ))}
      <circle cx="50" cy="50" r="31" fill="#1f3f8f" stroke="#fff" strokeWidth="3" />
      <text x="50" y="59" textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="22" fill="#fff">BIS</text>
    </svg>
  )
}

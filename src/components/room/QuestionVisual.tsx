/* Pictures that go with some questions: the acrostic poem, binary bulbs,
   the element lock, the Caesar shift strip, coded text and the mirror ray. */
import { Lightbulb } from 'lucide-react'
import type { Visual } from '../../game/types'

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function QuestionVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'poem':
      return (
        <blockquote className="mt-4 rounded-md bg-black/5 px-4 py-3 font-hand text-[1.45rem] leading-snug">
          {visual.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </blockquote>
      )

    case 'bulbs':
      return (
        <div className="mt-5 flex justify-center gap-3 sm:gap-5" role="img" aria-label={`Bulbs: ${visual.states.map((s) => (s ? 'on' : 'off')).join(', ')}`}>
          {visual.states.map((on, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span
                className={`grid h-14 w-14 place-items-center rounded-full border-2 sm:h-16 sm:w-16 ${
                  on ? 'border-amber bg-amber text-paper-ink shadow-[0_0_24px_#ffc857]' : 'border-white/20 bg-white/5 text-white/30'
                }`}
              >
                <Lightbulb size={28} aria-hidden fill={on ? 'currentColor' : 'none'} />
              </span>
              <span className="font-bold opacity-80">{on ? 'ON' : 'OFF'}</span>
              <span className="tabular rounded bg-black/30 px-2 font-display text-sm">{visual.values[i]}</span>
            </div>
          ))}
        </div>
      )

    case 'lock':
      return (
        <div className="mt-5 flex items-center justify-center gap-2" role="img" aria-label={`The lock shows ${visual.numbers.join(', ')}`}>
          {visual.numbers.map((n, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="tabular grid h-16 w-14 place-items-center rounded-md border-2 border-black/60 bg-gradient-to-b from-[#2a2a2a] via-[#3d3d3d] to-[#2a2a2a] font-display text-2xl text-[#b4f0a0] shadow-inner">
                {n}
              </span>
              {i < visual.numbers.length - 1 && <span className="font-display text-xl opacity-70">–</span>}
            </div>
          ))}
        </div>
      )

    case 'cipherText':
      return (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-display text-xl tracking-[0.15em] sm:text-2xl" aria-label={`Coded message: ${visual.text}`}>
          {visual.text.split(' ').map((w, i) => (
            <span key={i} className="rounded bg-black/10 px-1.5">{w}</span>
          ))}
        </p>
      )

    case 'cipherWheel':
      return (
        <div className="mt-4 overflow-x-auto rounded-md bg-black/10 p-2" aria-label="Caesar shift helper: each letter in the top row becomes the letter below it">
          <table className="mx-auto border-collapse font-display text-[0.8rem] sm:text-sm">
            <tbody>
              <tr>
                {ABC.split('').map((c) => (
                  <td key={c} className="px-[3px] text-center">{c}</td>
                ))}
              </tr>
              <tr aria-hidden>
                {ABC.split('').map((c) => (
                  <td key={c} className="text-center opacity-60">↓</td>
                ))}
              </tr>
              <tr>
                {ABC.split('').map((c, i) => (
                  <td key={c} className="px-[3px] text-center text-[#a8341a]">{ABC[(i + 3) % 26]}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="mt-1 text-center font-hand text-lg">Top row: normal. Bottom row: shifted 3 forward.</p>
        </div>
      )

    case 'mirrorRay': {
      const a = (visual.angle * Math.PI) / 180
      const len = 120
      const cx = 160
      const cy = 150
      return (
        <svg viewBox="0 0 320 170" className="mx-auto mt-3 w-full max-w-sm" role="img" aria-label={`A light ray hits a mirror at ${visual.angle} degrees from the normal`}>
          <line x1="20" y1={cy} x2="300" y2={cy} stroke="#5b6b8a" strokeWidth="6" />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={28 + i * 20} y1={cy + 3} x2={18 + i * 20} y2={cy + 15} stroke="#5b6b8a" strokeWidth="2" />
          ))}
          <line x1={cx} y1={cy} x2={cx} y2={20} stroke="currentColor" strokeDasharray="6 6" strokeWidth="2" opacity=".7" />
          <text x={cx + 6} y={30} fontSize="13" fill="currentColor">normal</text>
          <line x1={cx - Math.sin(a) * len} y1={cy - Math.cos(a) * len} x2={cx} y2={cy} stroke="#E4572E" strokeWidth="4" />
          <line x1={cx} y1={cy} x2={cx + Math.sin(a) * len} y2={cy - Math.cos(a) * len} stroke="#E4572E" strokeWidth="4" strokeDasharray="10 6" />
          <text x={cx - 46} y={cy - 70} fontSize="16" fontWeight="800" fill="currentColor">{visual.angle}°</text>
          <text x={cx + 30} y={cy - 70} fontSize="18" fontWeight="800" fill="#E4572E">?</text>
        </svg>
      )
    }
  }
}

/* The in-room object a question is written on. Each room has its own:
   whiteboard, parchment, open book, lab lock, computer screen, mirror. */
import type { ReactNode } from 'react'
import type { Surface as SurfaceKind } from '../../game/types'

interface Props {
  kind: SurfaceKind
  children: ReactNode
}

export function Surface({ kind, children }: Props) {
  switch (kind) {
    case 'whiteboard':
      return (
        <div className="relative rounded-lg border-[10px] border-[#b9c0cc] bg-[#f8faff] p-5 text-[#1e3a8a] shadow-[inset_0_0_40px_rgb(0_0_0/0.08),0_18px_40px_rgb(0_0_0/0.5)] sm:p-7">
          {children}
          <div aria-hidden className="absolute -bottom-[22px] left-[10%] right-[10%] h-3 rounded-b bg-[#8d95a3]" />
          <div aria-hidden className="absolute -bottom-[26px] left-[18%] h-3 w-10 rounded-sm bg-alarm" />
          <div aria-hidden className="absolute -bottom-[26px] left-[26%] h-3 w-10 rounded-sm bg-[#2b5a8a]" />
        </div>
      )
    case 'parchment':
      return (
        <div
          className="relative rounded-sm p-6 text-[#3f2510] shadow-[0_18px_40px_rgb(0_0_0/0.5)] sm:p-8"
          style={{ background: 'radial-gradient(ellipse at center, #f1dfb4 40%, #d7b77a 100%)' }}
        >
          <div aria-hidden className="absolute -top-3 left-[-8px] right-[-8px] h-6 rounded-full bg-[#a07a45] shadow" />
          <div aria-hidden className="absolute -bottom-3 left-[-8px] right-[-8px] h-6 rounded-full bg-[#a07a45] shadow" />
          {children}
        </div>
      )
    case 'book':
      return (
        <div
          className="relative rounded-md p-6 text-[#2b1a12] shadow-[0_18px_40px_rgb(0_0_0/0.5)] sm:p-8"
          style={{
            background:
              'linear-gradient(90deg, #e9dcc0 0%, #f7efdc 8%, #f7efdc 92%, #e2d2b0 100%)',
            borderLeft: '10px solid #6b2b2b',
            borderRight: '10px solid #6b2b2b',
          }}
        >
          {children}
        </div>
      )
    case 'lockpanel':
      return (
        <div className="relative rounded-xl border-4 border-[#4a525c] bg-gradient-to-b from-[#9aa3ad] to-[#6f7983] p-3 shadow-[0_18px_40px_rgb(0_0_0/0.5)] sm:p-4">
          {[['left-2', 'top-2'], ['right-2', 'top-2'], ['left-2', 'bottom-2'], ['right-2', 'bottom-2']].map(([h, v]) => (
            <span key={h + v} aria-hidden className={`absolute ${h} ${v} h-3 w-3 rounded-full bg-[#4a525c] shadow-inner`} />
          ))}
          <div className="rounded-lg border-2 border-black/60 bg-[#0f2a1a] p-5 text-[#c8ffc0] shadow-[inset_0_0_30px_rgb(0_0_0/0.7)] [text-shadow:0_0_8px_rgb(120_255_150/0.35)] sm:p-6">
            {children}
          </div>
        </div>
      )
    case 'terminal':
      return (
        <div className="relative rounded-2xl border-[12px] border-[#1d1d22] bg-[#04140a] p-5 text-[#9dffb5] shadow-[0_0_0_2px_#333,0_18px_40px_rgb(0_0_0/0.6)] sm:p-7">
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-md opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #000 0 1px, transparent 1px 3px)' }} />
          <div className="relative font-mono">{children}</div>
        </div>
      )
    case 'mirror':
      return (
        <div className="relative rounded-[28px] border-[10px] border-[#c9ced8] p-5 text-paper-ink shadow-[0_18px_40px_rgb(0_0_0/0.55)] sm:p-7" style={{ background: 'linear-gradient(135deg, #f4f8ff 0%, #dce7f7 45%, #f7fbff 55%, #cfdcf0 100%)' }}>
          {children}
        </div>
      )
  }
}

/* "Search the room": things in each room the player can open or look at.
   One hides the exit-code digit (only after all five questions), one holds
   an excuse note to collect, the rest are notes or nothing at all. */
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useState } from 'react'
import {
  Amphora, Archive, KeyRound, StickyNote, BookMarked, Box, Check, ClipboardList, DoorClosed, FlaskRound, Glasses, Globe, Keyboard,
  Lamp, Library, Monitor, Printer, Refrigerator, ScrollText, Search, Trash2, UtensilsCrossed, type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { Hotspot, HotspotIcon } from '../../game/types'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'

const ICONS: Record<HotspotIcon, LucideIcon> = {
  drawer: Archive, bin: Trash2, board: ClipboardList, globe: Globe, scroll: ScrollText, vase: Amphora,
  book: BookMarked, shelf: Library, lamp: Lamp, beaker: FlaskRound, cabinet: Box, goggles: Glasses,
  monitor: Monitor, keyboard: Keyboard, printer: Printer, tray: UtensilsCrossed, fridge: Refrigerator, locker: DoorClosed,
}

interface Props {
  hotspots: Hotspot[]
  found: string[]
  /** True once all five questions are answered: the digit can be found. */
  questionsDone: boolean
  /** Highlight the shelf (after the questions, while the digit is still hidden). */
  urgent: boolean
  onSearch: (h: Hotspot) => void
}

export function SearchShelf({ hotspots, found, questionsDone, urgent, onSearch }: Props) {
  const [message, setMessage] = useState<{ id: string; text: string; kind: Hotspot['kind'] | 'stuck' } | null>(null)
  const digitSpot = hotspots.find((h) => h.kind === 'digit')
  const excuseSpot = hotspots.find((h) => h.kind === 'excuse')

  return (
    <section aria-labelledby="search-title" className={`rounded-[28px] border-2 p-4 ${urgent ? 'border-amber bg-ink/95' : 'border-white/10 bg-ink/90'} shadow-lg`}>
      <h2 id="search-title" className="flex items-center gap-2 font-display text-lg">
        <Search size={20} aria-hidden /> Search the room
      </h2>
      <p className="mt-1 text-sm font-semibold text-mist">
        Click the objects to search them. Two of them hide something; the rest are just jokes.
      </p>
      <ul className="mt-2 flex flex-wrap gap-2" aria-label="What to find in this room">
        {digitSpot && (
          <Goal
            icon={<KeyRound size={16} aria-hidden />}
            done={found.includes(digitSpot.id)}
            label="Exit-code digit"
            note={found.includes(digitSpot.id) ? 'found' : questionsDone ? 'ready: find it now!' : 'unlocks after all 5 questions'}
            highlight={urgent}
          />
        )}
        {excuseSpot && (
          <Goal
            icon={<StickyNote size={16} aria-hidden />}
            done={found.includes(excuseSpot.id)}
            label="Excuse note"
            note={found.includes(excuseSpot.id) ? 'found' : 'for your Reflection Report'}
          />
        )}
      </ul>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {hotspots.map((h) => (
          <HotspotButton
            key={h.id}
            h={h}
            searched={found.includes(h.id)}
            onClick={() => {
              if (h.kind === 'digit' && !questionsDone) {
                sfx.locked()
                setMessage({ id: h.id, text: "Something rattles inside, but it won't open yet. Answer all five questions first.", kind: 'stuck' })
                return false
              }
              sfx.unlock()
              onSearch(h)
              setMessage({ id: h.id, text: h.text, kind: h.kind })
              return true
            }}
          />
        ))}
      </ul>
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {message && message.kind !== 'digit' && (
            <motion.div
              key={message.id + message.kind}
              className="paper relative mt-4 p-4"
              initial={{ opacity: 0, y: -8, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={springs.gentle}
            >
              {message.kind === 'excuse' && <p className="font-display text-sm text-[#8a5a00]">Excuse note found! Mr. Kevin will read it later…</p>}
              <p className={message.kind === 'excuse' || message.kind === 'note' ? 'font-hand text-xl' : 'font-semibold'}>{message.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function HotspotButton({ h, searched, onClick }: { h: Hotspot; searched: boolean; onClick: () => boolean }) {
  const Icon = ICONS[h.icon]
  const controls = useAnimationControls()
  return (
    <li>
      <motion.button
        type="button"
        animate={controls}
        onClick={() => {
          const ok = onClick()
          void controls.start(ok ? { rotate: [0, -6, 6, -3, 0], scale: [1, 1.06, 1] } : { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.4 })
        }}
        className={`relative flex min-h-[84px] w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center text-sm font-bold transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
          searched ? 'border-[#3f9a5d]/60 bg-mint/10 text-mist' : 'border-white/15 bg-white/5 text-white hover:border-amber hover:bg-amber/10'
        }`}
        aria-label={`${h.label}${searched ? ' (searched)' : ''}`}
      >
        <Icon size={30} aria-hidden strokeWidth={1.75} />
        <span className="leading-tight">{h.label}</span>
        {searched && (
          <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-mint text-[#0f2d1a]">
            <Check size={14} strokeWidth={3} />
          </span>
        )}
      </motion.button>
    </li>
  )
}

function Goal({ icon, label, note, done, highlight = false }: { icon: ReactNode; label: string; note: string; done: boolean; highlight?: boolean }) {
  return (
    <li
      className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-bold ${
        done ? 'border-[#3f9a5d] bg-mint/15 text-mint' : highlight ? 'border-amber bg-amber/15 text-amber' : 'border-white/20 text-white'
      }`}
    >
      {done ? <Check size={16} strokeWidth={3} aria-hidden /> : icon}
      <span>{label}</span>
      <span className="font-semibold opacity-80">· {note}</span>
    </li>
  )
}

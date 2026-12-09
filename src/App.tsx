import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { GameProvider, useGame } from './game/state'
import { durations } from './game/motion'
import { StartScreen } from './pages/StartScreen'
import { SchoolMap } from './pages/SchoolMap'
import { RoomPage } from './pages/RoomPage'
import { KeypadPage } from './pages/KeypadPage'
import { YardPage } from './pages/YardPage'
import { EscapePage } from './pages/EscapePage'
import { ReportPage } from './pages/ReportPage'
import { CaughtOverlay } from './components/room/CaughtOverlay'
import { HideOverlay } from './components/room/HideOverlay'

function Screens() {
  const { state } = useGame()
  const screens = {
    start: StartScreen,
    map: SchoolMap,
    room: RoomPage,
    keypad: KeypadPage,
    yard: YardPage,
    escape: EscapePage,
    report: ReportPage,
  }
  const Current = screens[state.screen]
  const key = state.screen === 'room' ? `room-${state.room}` : state.screen
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: durations.normal }}
        >
          <Current />
        </motion.div>
      </AnimatePresence>
      <HideOverlay />
      <CaughtOverlay />
    </>
  )
}

export function App() {
  return (
    // reducedMotion="user": players who ask their device for less motion get calmer animations
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <Screens />
      </GameProvider>
    </MotionConfig>
  )
}

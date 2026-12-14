import { useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { setDanger, setMood, type Mood } from './game/audio'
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

  // The music changes with the place: calm for thinking, sneaky in the hallways,
  // tense with Mr. Kevin in the cafeteria and at the exit, a chase in the yard.
  const mood: Mood =
    state.screen === 'map' ? 'sneak'
    : state.screen === 'room' ? (state.room === 'cafeteria' ? 'tense' : 'calm')
    : state.screen === 'keypad' ? 'tense'
    : state.screen === 'yard' ? 'chase'
    : state.screen === 'escape' || state.screen === 'report' ? 'win'
    : 'calm'
  useEffect(() => {
    setMood(mood)
    if (state.screen !== 'map') setDanger(0)
  }, [mood, state.screen])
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

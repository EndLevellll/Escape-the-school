import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { isMuted, onMuteChange, setMuted, startMusic } from '../../game/audio'

export function SoundToggle({ className = '' }: { className?: string }) {
  const [muted, setM] = useState(isMuted())
  useEffect(() => onMuteChange(setM), [])
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      aria-pressed={!muted}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      title={muted ? 'Sound off' : 'Sound on'}
      onClick={() => {
        setMuted(!muted)
        if (muted) startMusic()
      }}
    >
      {muted ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
    </button>
  )
}

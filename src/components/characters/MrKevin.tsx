/* =========================================================
   Mr. Kevin — illustrated from the reference photo in
   src/assets/reference/mr-kevin-reference.png:
   bald head, full dark-brown beard, thick brows, light-blue
   shirt with rolled sleeves, black knit vest, navy tie,
   TEACHER lanyard badge, wristwatch, arms crossed.
   He carries his sage-green insulated coffee mug, and wears a cap outdoors.
   ========================================================= */
import { useId } from 'react'

export type KevinMood = 'stern' | 'smile' | 'shock'

interface Props {
  mood?: KevinMood
  /** Dark shape with a rim light, for hallway appearances. */
  silhouette?: boolean
  /** Draw legs and shoes too (for hallways and the map). */
  fullBody?: boolean
  /** His cap, which he wears outside. */
  hat?: boolean
  /** His sage-green insulated coffee mug, which he carries almost everywhere. */
  bottle?: boolean
  className?: string
  title?: string
}

const C = {
  skin: '#E9B597',
  skinShade: '#CF9578',
  beard: '#3A2417',
  beardDark: '#24160E',
  brow: '#2A1A10',
  shirt: '#A9C0EE',
  shirtShade: '#7E98CF',
  vest: '#1D1E27',
  vestLine: '#2C2E3B',
  tie: '#1E2A55',
  badge: '#F7F7F2',
  watch: '#2B2B30',
}

export function MrKevin({ mood = 'stern', silhouette = false, fullBody = false, hat = false, bottle = true, className, title = 'Mr. Kevin' }: Props) {
  const id = useId().replace(/:/g, '')
  const c = silhouette
    ? Object.fromEntries(Object.keys(C).map((k) => [k, '#0c0e1c'])) as typeof C
    : C

  return (
    <svg viewBox={fullBody ? '0 0 200 400' : '0 0 200 260'} className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`head-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={c.skin} />
          <stop offset="1" stopColor={c.skinShade} />
        </linearGradient>
        <pattern id={`knit-${id}`} width="6" height="8" patternUnits="userSpaceOnUse">
          <rect width="6" height="8" fill={c.vest} />
          <path d="M0 0 L3 4 L6 0 M0 4 L3 8 L6 4" stroke={c.vestLine} strokeWidth="1" fill="none" />
        </pattern>
      </defs>

      {fullBody && (
        <g>
          {/* trousers + shoes */}
          <path d="M50 240 L150 240 L146 380 L106 380 L100 290 L94 380 L54 380 Z" fill={silhouette ? c.vest : '#2b2f3d'} />
          <path d="M100 290 L100 380" stroke="#1a1c26" strokeWidth="2" />
          <path d="M48 376 L96 376 L98 394 L40 394 C40 386 43 379 48 376 Z" fill={silhouette ? c.vest : '#151515'} />
          <path d="M104 376 L152 376 C157 379 160 386 160 394 L102 394 Z" fill={silhouette ? c.vest : '#151515'} />
        </g>
      )}

      {/* Torso: shirt */}
      <path d={fullBody ? "M38 250 C26 190 38 156 68 144 L132 144 C162 156 174 190 162 250 Z" : "M22 260 C22 190 38 156 68 144 L132 144 C162 156 178 190 178 260 Z"} fill={c.shirt} />
      <path d="M150 160 C166 178 174 210 178 260 L160 260 C160 220 156 190 150 160Z" fill={c.shirtShade} opacity="0.7" />

      {/* Knit vest with V-neck */}
      <path
        d={fullBody ? "M50 250 C46 205 52 170 72 150 L90 146 L100 182 L110 146 L128 150 C148 170 154 205 150 250 Z" : "M46 260 C44 205 52 170 72 150 L90 146 L100 182 L110 146 L128 150 C148 170 156 205 154 260 Z"}
        fill={`url(#knit-${id})`}
      />

      {/* Collar + tie */}
      <path d="M84 140 L100 152 L92 162 L80 150 Z" fill={c.shirt} stroke={c.shirtShade} strokeWidth="1.5" />
      <path d="M116 140 L100 152 L108 162 L120 150 Z" fill={c.shirt} stroke={c.shirtShade} strokeWidth="1.5" />
      <path d="M96 150 L104 150 L107 158 L103 162 L97 162 L93 158 Z" fill={c.tie} />
      <path d="M97 162 L103 162 L107 188 L100 196 L93 188 Z" fill={c.tie} />

      {/* Lanyard + TEACHER badge */}
      <path d="M86 146 L95 182" stroke="#111" strokeWidth="3" />
      <path d="M114 146 L105 182" stroke="#111" strokeWidth="3" />
      <rect x="86" y="181" width="28" height="19" rx="2" fill={c.badge} stroke="#9aa" strokeWidth="1" />
      {!silhouette && (
        <>
          <rect x="97" y="183" width="6" height="4" fill="#333" />
          <text x="100" y="194" textAnchor="middle" fontSize="5.4" fontWeight="800" fontFamily="Nunito, sans-serif" fill="#222">
            TEACHER
          </text>
          <text x="100" y="198.5" textAnchor="middle" fontSize="3" fontFamily="Nunito, sans-serif" fill="#555">
            High School
          </text>
        </>
      )}

      {/* Upper arms */}
      <path d="M30 196 C26 176 34 158 56 150 C54 175 54 196 58 214 L40 222 Z" fill={c.shirt} />
      <path d="M170 196 C174 176 166 158 144 150 C146 175 146 196 142 214 L160 222 Z" fill={c.shirt} />

      {/* Crossed forearms: back arm */}
      <path d="M44 214 C70 226 118 230 150 222 L156 236 C120 246 70 244 40 232 Z" fill={c.skinShade} />
      {/* Rolled sleeve cuffs */}
      <path d="M34 206 L56 212 L50 236 L30 228 Z" fill={c.shirt} stroke={c.shirtShade} strokeWidth="2" />
      {/* Front arm */}
      <path d="M58 206 C88 200 130 200 160 210 L164 226 C132 220 90 222 56 228 Z" fill={c.skin} />
      <path d="M150 200 L172 206 L168 230 L146 226 Z" fill={c.shirt} stroke={c.shirtShade} strokeWidth="2" />
      {/* Fist tucked under the arm */}
      <ellipse cx="60" cy="219" rx="9" ry="10" fill={c.skin} />
      {/* Watch */}
      <rect x="66" y="203" width="9" height="22" rx="2" fill={c.watch} />
      <circle cx="70.5" cy="214" r="5.5" fill={silhouette ? c.watch : '#555'} stroke={silhouette ? c.watch : '#ccc'} strokeWidth="1.5" />

      {/* His insulated coffee mug (sage green, steel rim and lid, side handle):
          taller than it is wide, held in the tucked hand */}
      {bottle && (
        <g>
          <path d="M48 190 C36 190 36 214 48 214" stroke={silhouette ? c.vest : '#93ab98'} strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="47" y="176" width="26" height="48" rx="5" fill={silhouette ? c.vest : '#a9c1ad'} />
          {!silhouette && <rect x="51" y="181" width="4" height="38" rx="2" fill="#fff" opacity=".28" />}
          {!silhouette && <path d="M57 200 l3 -5 l3 5 M60 195 v8" stroke="#6f8a74" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
          <rect x="46" y="170" width="28" height="8" rx="2" fill={silhouette ? c.vest : '#d6dadd'} />
          <rect x="47" y="165" width="26" height="6" rx="3" fill={silhouette ? c.vest : '#b9bfc4'} />
          <rect x="63" y="163" width="7" height="3" rx="1.5" fill={silhouette ? c.vest : '#9aa1a8'} />
          <ellipse cx="60" cy="219" rx="9" ry="10" fill={c.skin} />
        </g>
      )}

      {/* Neck */}
      <rect x="86" y="108" width="28" height="36" rx="8" fill={c.skinShade} />

      {/* Ears */}
      <ellipse cx="65" cy="76" rx="7" ry="11" fill={c.skinShade} />
      <ellipse cx="135" cy="76" rx="7" ry="11" fill={c.skinShade} />

      {/* Bald head */}
      <ellipse cx="100" cy="68" rx="35" ry="42" fill={`url(#head-${id})`} />
      {!silhouette && <ellipse cx="88" cy="40" rx="12" ry="6" fill="#fff" opacity="0.28" transform="rotate(-20 88 40)" />}

      {/* Beard */}
      <path
        d="M66 70 C62 102 68 132 86 146 C94 152 106 152 114 146 C132 132 138 102 134 70 C130 92 120 102 100 102 C80 102 70 92 66 70 Z"
        fill={c.beard}
      />
      <path d="M72 96 C76 120 86 136 100 142 C88 132 80 118 78 98 Z" fill={c.beardDark} opacity="0.6" />

      {/* Flat cap, for outdoors */}
      {hat && (
        <g>
          <path d="M62 54 C60 26 80 14 102 14 C126 14 142 28 140 54 Z" fill={silhouette ? c.vest : '#4a4f5c'} />
          <path d="M66 52 C80 44 122 44 136 52 C124 60 78 60 66 52 Z" fill={silhouette ? c.vest : '#363a45'} />
          {!silhouette && <path d="M74 30 C88 22 114 22 128 30" stroke="#5c6272" strokeWidth="3" fill="none" />}
        </g>
      )}

      {/* Face features */}
      {!silhouette && <Face mood={mood} c={c} />}
      {silhouette && (
        <>
          {/* glowing eyes in the dark — more funny than scary */}
          <ellipse cx="87" cy="73" rx="4" ry="2.2" fill="#FFC857" />
          <ellipse cx="113" cy="73" rx="4" ry="2.2" fill="#FFC857" />
        </>
      )}
    </svg>
  )
}

function Face({ mood, c }: { mood: KevinMood; c: typeof C }) {
  const eyeRy = mood === 'shock' ? 5 : 3.4
  return (
    <g>
      {/* Eyes */}
      <ellipse cx="87" cy="74" rx="5.5" ry={eyeRy} fill="#fff" />
      <ellipse cx="113" cy="74" rx="5.5" ry={eyeRy} fill="#fff" />
      <circle cx="87.5" cy="74.5" r="2.6" fill="#4F6E8E" />
      <circle cx="112.5" cy="74.5" r="2.6" fill="#4F6E8E" />
      <circle cx="87.5" cy="74.5" r="1.1" fill="#111" />
      <circle cx="112.5" cy="74.5" r="1.1" fill="#111" />

      {/* Brows */}
      {mood === 'stern' && (
        <>
          <path d="M76 64 Q86 64 96 70" stroke={c.brow} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M124 64 Q114 64 104 70" stroke={c.brow} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        </>
      )}
      {mood === 'smile' && (
        <>
          <path d="M77 66 Q86 61 96 65" stroke={c.brow} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M123 66 Q114 61 104 65" stroke={c.brow} strokeWidth="5" strokeLinecap="round" fill="none" />
        </>
      )}
      {mood === 'shock' && (
        <>
          <path d="M77 60 Q86 54 96 59" stroke={c.brow} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M123 60 Q114 54 104 59" stroke={c.brow} strokeWidth="5" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Nose */}
      <path d="M100 74 C97 86 95 92 100 94 C104 94 106 92 104 89" stroke={c.skinShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Mustache */}
      <path d="M82 104 C88 96 98 97 100 100 C102 97 112 96 118 104 C110 106 104 105 100 103 C96 105 90 106 82 104 Z" fill={c.beardDark} />

      {/* Mouth */}
      {mood === 'stern' && <path d="M93 110 L107 110" stroke="#5a2b22" strokeWidth="2.5" strokeLinecap="round" />}
      {mood === 'smile' && <path d="M90 108 Q100 118 110 108" stroke="#5a2b22" strokeWidth="3" fill="#7a3a2e" strokeLinecap="round" />}
      {mood === 'shock' && <ellipse cx="100" cy="112" rx="6" ry="7" fill="#5a2b22" />}

      {/* Sweat drop when shocked */}
      {mood === 'shock' && <path d="M136 50 C132 58 132 62 136 63 C140 62 140 58 136 50 Z" fill="#9fd3ff" />}
    </g>
  )
}

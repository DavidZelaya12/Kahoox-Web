import type { ReactNode } from 'react'

// Piezas del set de marca (confetti-pieces.svg): cada una en su celda de 40×40.
const SHAPES: Array<{ viewBox: string; shape: ReactNode }> = [
  {
    viewBox: '0 0 40 40',
    shape: (
      <rect
        x="12"
        y="15"
        width="16"
        height="10"
        rx="3"
        transform="rotate(-20 20 20)"
        fill="#e21b3c"
      />
    ),
  },
  {
    viewBox: '40 0 40 40',
    shape: <circle cx="60" cy="20" r="7" fill="#1368ce" />,
  },
  {
    viewBox: '80 0 40 40',
    shape: (
      <path
        d="M100 11l9 16H91z"
        fill="#fabc2f"
        stroke="#fabc2f"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  {
    viewBox: '120 0 40 40',
    shape: (
      <path
        d="M127 26c3-8 6 4 9-4s6 4 9-4"
        fill="none"
        stroke="#26890c"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    viewBox: '0 40 40 40',
    shape: (
      <path
        d="M20 49l8 11-8 11-8-11z"
        fill="#46178f"
        stroke="#46178f"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    ),
  },
  {
    viewBox: '40 40 40 40',
    shape: (
      <path
        d="M64 50 55 61h9l-5 9"
        fill="none"
        stroke="#fabc2f"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    viewBox: '80 40 40 40',
    shape: (
      <circle
        cx="100"
        cy="60"
        r="7"
        fill="none"
        stroke="#d89e00"
        strokeWidth="4"
      />
    ),
  },
  {
    viewBox: '120 40 40 40',
    shape: (
      <rect
        x="134"
        y="52"
        width="12"
        height="16"
        rx="3"
        transform="rotate(25 140 60)"
        fill="#ebddff"
      />
    ),
  },
]

const PIECES = Array.from({ length: 48 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 12) * 0.08,
  duration: 1.8 + (index % 5) * 0.25,
  drift: ((index % 7) - 3) * 18,
  size: 22 + (index % 4) * 6,
  shape: SHAPES[(index * 5) % SHAPES.length],
}))

type ConfettiProps = {
  burst: number
}

// `burst` cambia en cada celebración para reiniciar la animación.
export function Confetti({ burst }: ConfettiProps) {
  if (!burst) return null

  return (
    <div
      key={burst}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden motion-reduce:hidden"
    >
      {PIECES.map((piece, index) => (
        <svg
          key={index}
          viewBox={piece.shape.viewBox}
          width={piece.size}
          height={piece.size}
          className="absolute top-0"
          style={{
            left: `${piece.left}%`,
            animation: `confetti-fall ${piece.duration}s ease-in ${piece.delay}s both`,
            ['--confetti-drift' as string]: `${piece.drift}px`,
          }}
        >
          {piece.shape.shape}
        </svg>
      ))}
    </div>
  )
}

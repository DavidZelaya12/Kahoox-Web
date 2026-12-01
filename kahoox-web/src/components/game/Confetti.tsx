const COLORS = [
  '#e21b3c',
  '#1368ce',
  '#d89e00',
  '#26890c',
  '#46178f',
  '#fabc2f',
]
const PIECES = Array.from({ length: 48 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 12) * 0.08,
  duration: 1.8 + (index % 5) * 0.25,
  drift: ((index % 7) - 3) * 18,
  color: COLORS[index % COLORS.length],
  round: index % 3 === 0,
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
        <span
          key={index}
          className={
            piece.round
              ? 'absolute top-0 h-3 w-3 rounded-full'
              : 'absolute top-0 h-4 w-2 rounded-sm'
          }
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animation: `confetti-fall ${piece.duration}s ease-in ${piece.delay}s both`,
            ['--confetti-drift' as string]: `${piece.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

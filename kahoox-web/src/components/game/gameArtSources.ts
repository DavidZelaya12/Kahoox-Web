import answerCorrect from '../../assets/game/answer-correct.svg'
import answerWrong from '../../assets/game/answer-wrong.svg'
import crown from '../../assets/game/crown.svg'
import medalBronze from '../../assets/game/medal-bronze.svg'
import medalGold from '../../assets/game/medal-gold.svg'
import medalSilver from '../../assets/game/medal-silver.svg'
import pointsBolt from '../../assets/game/points-bolt.svg'
import streakFlame from '../../assets/game/streak-flame.svg'
import timerClock from '../../assets/game/timer-clock.svg'
import trophy from '../../assets/game/trophy.svg'

export const gameArt = {
  'answer-correct': answerCorrect,
  'answer-wrong': answerWrong,
  crown,
  'medal-gold': medalGold,
  'medal-silver': medalSilver,
  'medal-bronze': medalBronze,
  'points-bolt': pointsBolt,
  'streak-flame': streakFlame,
  'timer-clock': timerClock,
  trophy,
}

export type GameArtName = keyof typeof gameArt

const medals: Record<number, GameArtName> = {
  1: 'medal-gold',
  2: 'medal-silver',
  3: 'medal-bronze',
}

export function medalFor(rank: number): GameArtName | null {
  return medals[rank] ?? null
}

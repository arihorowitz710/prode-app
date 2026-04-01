import type { Match, Prediction, Tournament } from "@/lib/generated/prisma/client"

type ScoringRules = Pick<
  Tournament,
  "pointsExactScore" | "pointsCorrectResult" | "pointsCorrectAdvancer" | "pointsBonus"
>

/**
 * Calcula los puntos de un pronóstico SCORE (fútbol, básquet, hockey).
 * Retorna { points, isExact, isCorrect }
 */
export function calculateScorePoints(
  match: Pick<Match, "homeScore" | "awayScore">,
  prediction: Pick<Prediction, "predictedHome" | "predictedAway">,
  rules: ScoringRules,
  isKnockoutFinal = false
): { points: number; isExact: boolean; isCorrect: boolean } {
  const { homeScore, awayScore } = match
  const { predictedHome, predictedAway } = prediction

  if (
    homeScore === null || homeScore === undefined ||
    awayScore === null || awayScore === undefined ||
    predictedHome === null || predictedHome === undefined ||
    predictedAway === null || predictedAway === undefined
  ) {
    return { points: 0, isExact: false, isCorrect: false }
  }

  const isExact = homeScore === predictedHome && awayScore === predictedAway
  if (isExact) {
    const bonus = isKnockoutFinal ? rules.pointsBonus : 0
    return { points: rules.pointsExactScore + bonus, isExact: true, isCorrect: true }
  }

  const actualResult = Math.sign(homeScore - awayScore) // 1, -1, 0
  const predictedResult = Math.sign(predictedHome - predictedAway)
  const isCorrect = actualResult === predictedResult
  if (isCorrect) {
    return { points: rules.pointsCorrectResult, isExact: false, isCorrect: true }
  }

  return { points: 0, isExact: false, isCorrect: false }
}

/**
 * Calcula los puntos de un pronóstico SETS (tenis, vóley).
 * Misma lógica que SCORE pero semánticamente son sets ganados.
 */
export const calculateSetsPoints = calculateScorePoints

/**
 * Calcula los puntos de un pronóstico RANKING (F1, ciclismo).
 * Otorga pointsExactScore por cada posición exacta, pointsCorrectResult por
 * cada posición dentro del top-N predicho.
 */
export function calculateRankingPoints(
  actualRanking: string[], // array de teamIds en orden
  predictedRanking: string[],
  rules: ScoringRules
): number {
  let points = 0
  const predictedSet = new Set(predictedRanking)

  actualRanking.forEach((teamId, index) => {
    if (predictedRanking[index] === teamId) {
      // Posición exacta
      points += rules.pointsExactScore
    } else if (predictedSet.has(teamId)) {
      // Participante predicho en top-N pero posición incorrecta
      points += rules.pointsCorrectResult
    }
  })

  return points
}

/**
 * Determina el ganador/clasificado de un match para torneos de eliminación.
 * Retorna el teamId del clasificado, o null si no hay resultado.
 */
export function getAdvancer(match: Pick<Match, "homeTeamId" | "awayTeamId" | "homeScore" | "awayScore">): string | null {
  const { homeScore, awayScore, homeTeamId, awayTeamId } = match
  if (homeScore === null || homeScore === undefined || awayScore === null || awayScore === undefined) return null
  if (homeScore > awayScore) return homeTeamId
  if (awayScore > homeScore) return awayTeamId
  return null // empate sin resolución (no debería ocurrir en eliminatorias)
}

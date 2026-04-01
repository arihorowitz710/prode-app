"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { verifySession } from "@/lib/dal"
import { calculateScorePoints, calculateRankingPoints } from "@/lib/scoring"

/**
 * Guarda o actualiza el pronóstico de un usuario para un partido.
 */
export async function savePrediction(matchId: string, predictedHome: number, predictedAway: number) {
  const session = await verifySession()

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { round: true },
  })
  if (!match) return { error: "Partido no encontrado" }
  if (match.isFinished) return { error: "Este partido ya finalizó" }

  // Verificar deadline
  if (match.round.deadline && new Date() > match.round.deadline) {
    return { error: "El tiempo para pronosticar ya cerró" }
  }

  await prisma.prediction.upsert({
    where: { userId_matchId: { userId: session.userId, matchId } },
    create: { userId: session.userId, matchId, predictedHome, predictedAway },
    update: { predictedHome, predictedAway },
  })

  revalidatePath(`/tournaments/${match.tournamentId}/predictions`)
  return { success: true }
}

/**
 * Carga el resultado real de un partido (solo admin).
 */
export async function submitMatchResult(
  matchId: string,
  homeScore: number,
  awayScore: number
) {
  const session = await verifySession()

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      tournament: true,
      predictions: true,
      round: { include: { tournament: { select: { members: { where: { userId: session.userId } } } } } },
    },
  })

  if (!match) return { error: "Partido no encontrado" }

  // Verificar que el usuario es admin del torneo
  const isAdmin = await prisma.tournamentMember.findFirst({
    where: { tournamentId: match.tournamentId, userId: session.userId, role: "ADMIN" },
  })
  if (!isAdmin) return { error: "Solo el admin puede cargar resultados" }

  const rules = match.tournament

  // Actualizar resultado del match
  await prisma.match.update({
    where: { id: matchId },
    data: { homeScore, awayScore, isFinished: true },
  })

  // Calcular puntos para cada pronóstico y actualizar standings
  for (const prediction of match.predictions) {
    const { points, isExact, isCorrect } = calculateScorePoints(
      { homeScore, awayScore },
      { predictedHome: prediction.predictedHome, predictedAway: prediction.predictedAway },
      rules
    )

    await prisma.prediction.update({
      where: { id: prediction.id },
      data: { points },
    })

    await prisma.standing.upsert({
      where: { userId_tournamentId: { userId: prediction.userId, tournamentId: match.tournamentId } },
      create: {
        userId: prediction.userId,
        tournamentId: match.tournamentId,
        points,
        exactScores: isExact ? 1 : 0,
        correctResults: isCorrect && !isExact ? 1 : 0,
      },
      update: {
        points: { increment: points },
        exactScores: { increment: isExact ? 1 : 0 },
        correctResults: { increment: isCorrect && !isExact ? 1 : 0 },
      },
    })
  }

  // Actualizar posiciones en la tabla
  await recalculatePositions(match.tournamentId)

  revalidatePath(`/tournaments/${match.tournamentId}`)
  return { success: true }
}

async function recalculatePositions(tournamentId: string) {
  const standings = await prisma.standing.findMany({
    where: { tournamentId },
    orderBy: [{ points: "desc" }, { exactScores: "desc" }],
  })

  await Promise.all(
    standings.map((s, i) =>
      prisma.standing.update({ where: { id: s.id }, data: { position: i + 1 } })
    )
  )
}

export async function getStandings(tournamentId: string) {
  return prisma.standing.findMany({
    where: { tournamentId },
    include: { user: { select: { username: true } } },
    orderBy: [{ points: "desc" }, { exactScores: "desc" }],
  })
}

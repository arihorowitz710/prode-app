"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { verifySession } from "@/lib/dal"
import { generateCode } from "@/lib/codes"
import {
  generateLeagueRounds,
  generateKnockoutBracket,
  assignGroups,
  getRoundName,
} from "@/lib/tournament-generator"
import type { TournamentFormat } from "@/lib/generated/prisma/enums"

const TournamentSchema = z.object({
  name: z.string().min(2).max(80),
  leagueId: z.string().min(1),
  format: z.enum(["LEAGUE_SINGLE", "LEAGUE_DOUBLE", "KNOCKOUT_SINGLE", "KNOCKOUT_DOUBLE", "GROUP_KNOCKOUT", "GROUP_PLAYOFF", "SWISS"]),
  pointsExactScore: z.coerce.number().min(0).max(20).default(3),
  pointsCorrectResult: z.coerce.number().min(0).max(20).default(1),
  pointsCorrectAdvancer: z.coerce.number().min(0).max(20).default(2),
  pointsBonus: z.coerce.number().min(0).max(50).default(5),
  groupCount: z.coerce.number().min(2).max(16).optional(),
  teamIds: z.string().min(1), // JSON array of selected team IDs
})

export type TournamentState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createTournament(state: TournamentState, formData: FormData): Promise<TournamentState> {
  const session = await verifySession()

  const parsed = TournamentSchema.safeParse({
    name: formData.get("name"),
    leagueId: formData.get("leagueId"),
    format: formData.get("format"),
    pointsExactScore: formData.get("pointsExactScore"),
    pointsCorrectResult: formData.get("pointsCorrectResult"),
    pointsCorrectAdvancer: formData.get("pointsCorrectAdvancer"),
    pointsBonus: formData.get("pointsBonus"),
    groupCount: formData.get("groupCount") || undefined,
    teamIds: formData.get("teamIds"),
  })

  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors }

  const {
    name, leagueId, format, pointsExactScore, pointsCorrectResult,
    pointsCorrectAdvancer, pointsBonus, groupCount, teamIds: teamIdsJson,
  } = parsed.data

  const teamIds: string[] = JSON.parse(teamIdsJson)
  if (teamIds.length < 2) return { message: "Seleccioná al menos 2 equipos" }

  // Generar código único
  let code = generateCode()
  while (await prisma.tournament.findUnique({ where: { code } })) {
    code = generateCode()
  }

  // Crear torneo + admin member en transacción
  const tournament = await prisma.$transaction(async (tx) => {
    const t = await tx.tournament.create({
      data: {
        name,
        code,
        format: format as TournamentFormat,
        leagueId,
        createdBy: session.userId,
        pointsExactScore,
        pointsCorrectResult,
        pointsCorrectAdvancer,
        pointsBonus,
        groupCount: groupCount ?? null,
        status: "OPEN",
        members: {
          create: { userId: session.userId, role: "ADMIN" },
        },
      },
    })

    // Generar rondas y partidos según el formato
    await generateRoundsAndMatches(tx, t.id, format as TournamentFormat, teamIds, groupCount)

    // Crear standings vacíos para el admin
    await tx.standing.create({ data: { userId: session.userId, tournamentId: t.id } })

    return t
  })

  revalidatePath("/dashboard")
  redirect(`/tournaments/${tournament.id}`)
}

async function generateRoundsAndMatches(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  tournamentId: string,
  format: TournamentFormat,
  teamIds: string[],
  groupCount?: number
) {
  if (format === "LEAGUE_SINGLE" || format === "LEAGUE_DOUBLE") {
    const rounds = generateLeagueRounds(teamIds)
    const allRounds = format === "LEAGUE_DOUBLE" ? [...rounds, ...rounds.map((r) => [...r])] : rounds

    for (let i = 0; i < allRounds.length; i++) {
      const round = await tx.round.create({
        data: { tournamentId, name: `Jornada ${i + 1}`, number: i + 1 },
      })
      for (const [home, away] of allRounds[i]) {
        await tx.match.create({
          data: { tournamentId, roundId: round.id, homeTeamId: home, awayTeamId: away },
        })
      }
    }
  } else if (format === "KNOCKOUT_SINGLE" || format === "KNOCKOUT_DOUBLE") {
    const bracket = generateKnockoutBracket(teamIds)
    let matchCount = teamIds.length
    for (let i = 0; i < bracket.length; i++) {
      matchCount = Math.ceil(matchCount / 2)
      const roundName = getRoundName(bracket[i].length)
      const round = await tx.round.create({
        data: { tournamentId, name: roundName, number: i + 1 },
      })
      for (const [home, away] of bracket[i]) {
        await tx.match.create({
          data: {
            tournamentId,
            roundId: round.id,
            homeTeamId: home === "BYE" || home === "TBD" ? null : home,
            awayTeamId: away === "BYE" || away === "TBD" ? null : away,
          },
        })
      }
    }
  } else if (format === "GROUP_KNOCKOUT" || format === "GROUP_PLAYOFF") {
    const groups = assignGroups(teamIds, groupCount ?? 4)
    for (let g = 0; g < groups.length; g++) {
      const groupTeams = groups[g]
      const groupRounds = generateLeagueRounds(groupTeams)
      for (let r = 0; r < groupRounds.length; r++) {
        const round = await tx.round.create({
          data: {
            tournamentId,
            name: `Grupo ${String.fromCharCode(65 + g)} - Fecha ${r + 1}`,
            number: g * 10 + r + 1,
          },
        })
        for (const [home, away] of groupRounds[r]) {
          await tx.match.create({
            data: { tournamentId, roundId: round.id, homeTeamId: home, awayTeamId: away },
          })
        }
      }
    }
    // Fase eliminatoria (TBD)
    const advancersPerGroup = format === "GROUP_KNOCKOUT" ? 2 : 2
    const totalAdvancers = groups.length * advancersPerGroup
    const knockoutRounds = generateKnockoutBracket(Array(totalAdvancers).fill("TBD"))
    const groupRoundCount = groups[0] ? generateLeagueRounds(groups[0]).length : 0
    let baseRoundNumber = groups.length * groupRoundCount + 1
    for (let i = 0; i < knockoutRounds.length; i++) {
      const roundName = i === 0 ? "Octavos de final" : getRoundName(knockoutRounds[i].length)
      const round = await tx.round.create({
        data: { tournamentId, name: roundName, number: baseRoundNumber++ },
      })
      for (const [, ] of knockoutRounds[i]) {
        await tx.match.create({
          data: { tournamentId, roundId: round.id, homeTeamId: null, awayTeamId: null },
        })
      }
    }
  } else if (format === "SWISS") {
    // Ronda 1 con emparejamientos aleatorios; el resto se generan dinámicamente
    const shuffled = [...teamIds].sort(() => Math.random() - 0.5)
    const round = await tx.round.create({
      data: { tournamentId, name: "Ronda 1", number: 1 },
    })
    for (let i = 0; i < shuffled.length - 1; i += 2) {
      await tx.match.create({
        data: { tournamentId, roundId: round.id, homeTeamId: shuffled[i], awayTeamId: shuffled[i + 1] },
      })
    }
  }
}

export async function joinTournament(code: string) {
  const session = await verifySession()

  const tournament = await prisma.tournament.findUnique({
    where: { code: code.toUpperCase() },
    select: { id: true, name: true, status: true },
  })

  if (!tournament) return { error: "Código inválido. Verificá el código e intentá de nuevo." }
  if (tournament.status === "FINISHED") return { error: "Este torneo ya finalizó." }

  const existing = await prisma.tournamentMember.findUnique({
    where: { userId_tournamentId: { userId: session.userId, tournamentId: tournament.id } },
  })
  if (existing) return { error: "Ya sos miembro de este torneo." }

  await prisma.$transaction([
    prisma.tournamentMember.create({
      data: { userId: session.userId, tournamentId: tournament.id, role: "MEMBER" },
    }),
    prisma.standing.create({
      data: { userId: session.userId, tournamentId: tournament.id },
    }),
  ])

  revalidatePath("/dashboard")
  return { tournamentId: tournament.id, name: tournament.name }
}

export async function getUserTournaments(userId: string) {
  return prisma.tournamentMember.findMany({
    where: { userId },
    include: {
      tournament: {
        include: {
          league: { select: { name: true, sport: true } },
          _count: { select: { members: true } },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  })
}

export async function getTournamentDetail(id: string, userId: string) {
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      league: { select: { name: true, sport: true, resultType: true } },
      members: {
        include: { user: { select: { username: true } } },
        orderBy: { joinedAt: "asc" },
      },
      rounds: {
        include: {
          matches: {
            include: {
              homeTeam: true,
              awayTeam: true,
              predictions: { where: { userId } },
            },
          },
        },
        orderBy: { number: "asc" },
      },
    },
  })

  if (!tournament) return null

  const member = tournament.members.find((m) => m.userId === userId)
  if (!member) return null

  return { tournament, isAdmin: member.role === "ADMIN" }
}

"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { verifySession } from "@/lib/dal"
import type { Sport, ResultType } from "@/lib/generated/prisma/enums"

const LeagueSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(60),
  sport: z.enum(["FOOTBALL", "BASKETBALL", "HOCKEY", "TENNIS", "VOLLEYBALL", "F1", "ESPORTS", "OTHER"]),
  resultType: z.enum(["SCORE", "SETS", "RANKING"]),
  isPublic: z.boolean().default(true),
})

const TeamSchema = z.object({
  name: z.string().min(1).max(60),
  logoUrl: z.string().url().optional().or(z.literal("")),
})

export type LeagueState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createLeague(state: LeagueState, formData: FormData): Promise<LeagueState> {
  const session = await verifySession()

  const parsed = LeagueSchema.safeParse({
    name: formData.get("name"),
    sport: formData.get("sport"),
    resultType: formData.get("resultType"),
    isPublic: formData.get("isPublic") === "true",
  })

  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors }

  const { name, sport, resultType, isPublic } = parsed.data

  // Parsear equipos del form
  const teams: Array<{ name: string; logoUrl?: string }> = []
  let i = 0
  while (formData.get(`team_${i}_name`)) {
    const teamParsed = TeamSchema.safeParse({
      name: formData.get(`team_${i}_name`),
      logoUrl: formData.get(`team_${i}_logo`) || "",
    })
    if (teamParsed.success) {
      teams.push({
        name: teamParsed.data.name,
        logoUrl: teamParsed.data.logoUrl || undefined,
      })
    }
    i++
  }

  if (teams.length < 2) return { message: "Una liga necesita al menos 2 equipos" }

  const league = await prisma.league.create({
    data: {
      name,
      sport: sport as Sport,
      resultType: resultType as ResultType,
      isPublic,
      createdBy: session.userId,
      teams: {
        create: teams.map((t, idx) => ({ ...t, order: idx })),
      },
    },
  })

  revalidatePath("/leagues")
  redirect(`/leagues/${league.id}`)
}

export async function getPublicLeagues(query?: string) {
  return prisma.league.findMany({
    where: {
      isPublic: true,
      ...(query ? { name: { contains: query, mode: "insensitive" } } : {}),
    },
    include: { creator: { select: { username: true } }, _count: { select: { teams: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  })
}

export async function getLeague(id: string) {
  return prisma.league.findUnique({
    where: { id },
    include: {
      creator: { select: { username: true } },
      teams: { orderBy: { order: "asc" } },
    },
  })
}

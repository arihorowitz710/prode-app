"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { verifySession } from "@/lib/dal"
import { calculateScorePoints } from "@/lib/scoring"

// ─── Types ────────────────────────────────────────────────────────────────────

export type FixtureMatch = {
  round: string
  home: string
  away: string
  date?: string | null
}

export type ImportResult = {
  success?: boolean
  error?: string
  imported?: number
  updated?: number
  notFound?: string[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalize(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
}

function findTeam(teams: { id: string; name: string }[], query: string) {
  const q = normalize(query)
  return (
    teams.find((t) => normalize(t.name) === q) ||
    teams.find((t) => normalize(t.name).startsWith(q) || q.startsWith(normalize(t.name))) ||
    teams.find((t) => normalize(t.name).includes(q) || q.includes(normalize(t.name))) ||
    null
  )
}

async function verifyAdmin(tournamentId: string, userId: string) {
  const m = await prisma.tournamentMember.findFirst({
    where: { tournamentId, userId, role: "ADMIN" },
  })
  return !!m
}

// Applies a result to a match and calculates points for predictions
async function applyResult(matchId: string, homeScore: number, awayScore: number) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { tournament: true, predictions: true },
  })
  if (!match || match.isFinished) return false

  await prisma.match.update({
    where: { id: matchId },
    data: { homeScore, awayScore, isFinished: true },
  })

  for (const prediction of match.predictions) {
    const { points, isExact, isCorrect } = calculateScorePoints(
      { homeScore, awayScore },
      { predictedHome: prediction.predictedHome, predictedAway: prediction.predictedAway },
      match.tournament
    )
    await prisma.prediction.update({ where: { id: prediction.id }, data: { points } })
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

  // Recalculate positions
  const standings = await prisma.standing.findMany({
    where: { tournamentId: match.tournamentId },
    orderBy: [{ points: "desc" }, { exactScores: "desc" }],
  })
  await Promise.all(
    standings.map((s, i) => prisma.standing.update({ where: { id: s.id }, data: { position: i + 1 } }))
  )
  return true
}

// ─── Core fixture processor ────────────────────────────────────────────────

async function processFixtureMatches(
  tournamentId: string,
  matches: FixtureMatch[],
  teams: { id: string; name: string }[]
) {
  const notFound = new Set<string>()
  let imported = 0

  // Group by round name
  const byRound = new Map<string, FixtureMatch[]>()
  for (const m of matches) {
    const list = byRound.get(m.round) ?? []
    list.push(m)
    byRound.set(m.round, list)
  }

  const existingRounds = await prisma.round.findMany({
    where: { tournamentId },
    include: { matches: { include: { homeTeam: true, awayTeam: true } } },
    orderBy: { number: "asc" },
  })
  let maxNumber = existingRounds.reduce((m, r) => Math.max(m, r.number), 0)

  for (const [roundName, roundMatches] of byRound) {
    // Find or create the round
    let round = existingRounds.find((r) => normalize(r.name) === normalize(roundName))
    if (!round) {
      round = await prisma.round.create({
        data: { tournamentId, name: roundName, number: ++maxNumber },
        include: { matches: { include: { homeTeam: true, awayTeam: true } } },
      })
    }

    for (const md of roundMatches) {
      const homeTeam = findTeam(teams, md.home)
      const awayTeam = findTeam(teams, md.away)

      if (!homeTeam) { notFound.add(md.home); continue }
      if (!awayTeam) { notFound.add(md.away); continue }

      // Update existing match in this round if teams match
      const existing = round.matches.find((m) => {
        const hMatch = m.homeTeamId === homeTeam.id || m.awayTeamId === homeTeam.id
        const aMatch = m.homeTeamId === awayTeam.id || m.awayTeamId === awayTeam.id
        return hMatch && aMatch
      })

      if (existing) {
        await prisma.match.update({
          where: { id: existing.id },
          data: {
            homeTeamId: homeTeam.id,
            awayTeamId: awayTeam.id,
            ...(md.date ? { matchDate: new Date(md.date) } : {}),
          },
        })
      } else {
        await prisma.match.create({
          data: {
            tournamentId,
            roundId: round.id,
            homeTeamId: homeTeam.id,
            awayTeamId: awayTeam.id,
            ...(md.date ? { matchDate: new Date(md.date) } : {}),
          },
        })
      }
      imported++
    }
  }

  return { imported, notFound: [...notFound] }
}

// ─── Import from JSON ─────────────────────────────────────────────────────────
/**
 * JSON format expected:
 * [
 *   { "round": "Grupo A", "home": "Argentina", "away": "Marruecos", "date": "2026-06-14" },
 *   { "round": "Grupo A", "home": "USA", "away": "México", "date": "2026-06-14T21:00" }
 * ]
 */
export async function importFixturesFromJson(
  tournamentId: string,
  jsonText: string
): Promise<ImportResult> {
  const session = await verifySession()
  if (!(await verifyAdmin(tournamentId, session.userId))) {
    return { error: "Solo el admin puede importar fixtures" }
  }

  let matches: FixtureMatch[]
  try {
    const parsed = JSON.parse(jsonText)
    if (!Array.isArray(parsed)) return { error: 'El JSON debe ser un array. Ejemplo: [{ "round": "...", "home": "...", "away": "..." }]' }
    for (const m of parsed) {
      if (!m.round || !m.home || !m.away) {
        return { error: 'Cada partido debe tener "round", "home" y "away"' }
      }
    }
    matches = parsed
  } catch {
    return { error: "JSON inválido. Verificá el formato." }
  }

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: { leagueId: true },
  })
  if (!tournament) return { error: "Torneo no encontrado" }

  const teams = await prisma.team.findMany({ where: { leagueId: tournament.leagueId } })
  const result = await processFixtureMatches(tournamentId, matches, teams)

  revalidatePath(`/tournaments/${tournamentId}/admin`)
  return { success: true, imported: result.imported, notFound: result.notFound }
}

// ─── Import from TheSportsDB ──────────────────────────────────────────────────
/**
 * TheSportsDB is completely free, no API key needed.
 * League IDs: Premier League = 4328, World Cup = 4429, Euro = 4502
 * Copa América = 4432, Bundesliga = 4331, La Liga = 4335, Serie A = 4332, Ligue 1 = 4334
 * Season format: "2024-2025" for club leagues, "2024" for international tournaments
 */
export async function importFixturesFromTheSportsDB(
  tournamentId: string,
  leagueId: string,
  season: string
): Promise<ImportResult> {
  const session = await verifySession()
  if (!(await verifyAdmin(tournamentId, session.userId))) {
    return { error: "Solo el admin puede importar fixtures" }
  }

  try {
    const url = `https://www.thesportsdb.com/api/v1/json/123/eventsseason.php?id=${leagueId}&s=${encodeURIComponent(season)}`
    const res = await fetch(url, { cache: "no-store" })
    if (!res.ok) return { error: `Error al conectar con TheSportsDB (${res.status})` }

    const data = await res.json()
    const events = data.events
    if (!events || !Array.isArray(events) || events.length === 0) {
      return { error: "No se encontraron eventos. Verificá el ID de liga y la temporada." }
    }

    const matches: FixtureMatch[] = events.map((e: Record<string, string>) => ({
      round: e.strRound || `Ronda ${e.intRound || ""}`,
      home: e.strHomeTeam,
      away: e.strAwayTeam,
      date: e.dateEvent
        ? e.strTime
          ? `${e.dateEvent}T${e.strTime.slice(0, 5)}`
          : e.dateEvent
        : null,
    }))

    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      select: { leagueId: true },
    })
    if (!tournament) return { error: "Torneo no encontrado" }

    const teams = await prisma.team.findMany({ where: { leagueId: tournament.leagueId } })
    const result = await processFixtureMatches(tournamentId, matches, teams)

    revalidatePath(`/tournaments/${tournamentId}/admin`)
    return { success: true, imported: result.imported, notFound: result.notFound }
  } catch (e) {
    return { error: `Error de red: ${e instanceof Error ? e.message : String(e)}` }
  }
}

// ─── Sync results from TheSportsDB ────────────────────────────────────────────

export async function syncResultsFromTheSportsDB(
  tournamentId: string,
  leagueId: string,
  season: string
): Promise<ImportResult> {
  const session = await verifySession()
  if (!(await verifyAdmin(tournamentId, session.userId))) {
    return { error: "Solo el admin puede sincronizar resultados" }
  }

  try {
    const url = `https://www.thesportsdb.com/api/v1/json/123/eventsseason.php?id=${leagueId}&s=${encodeURIComponent(season)}`
    const res = await fetch(url, { cache: "no-store" })
    if (!res.ok) return { error: `Error al conectar con TheSportsDB (${res.status})` }

    const data = await res.json()
    const events: Record<string, string>[] = data.events ?? []

    const finished = events.filter(
      (e) =>
        e.intHomeScore !== null &&
        e.intHomeScore !== "" &&
        e.strStatus === "Match Finished"
    )
    if (finished.length === 0) return { success: true, updated: 0 }

    const matches = await prisma.match.findMany({
      where: { tournamentId, isFinished: false },
      include: { homeTeam: true, awayTeam: true },
    })

    let updated = 0
    for (const event of finished) {
      const homeScore = parseInt(event.intHomeScore)
      const awayScore = parseInt(event.intAwayScore)
      if (isNaN(homeScore) || isNaN(awayScore)) continue

      const match = matches.find((m) => {
        if (!m.homeTeam || !m.awayTeam) return false
        const h = normalize(m.homeTeam.name)
        const a = normalize(m.awayTeam.name)
        const eh = normalize(event.strHomeTeam)
        const ea = normalize(event.strAwayTeam)
        return (h.includes(eh) || eh.includes(h)) && (a.includes(ea) || ea.includes(a))
      })

      if (match) {
        const applied = await applyResult(match.id, homeScore, awayScore)
        if (applied) updated++
      }
    }

    revalidatePath(`/tournaments/${tournamentId}`)
    return { success: true, updated }
  } catch (e) {
    return { error: `Error de red: ${e instanceof Error ? e.message : String(e)}` }
  }
}

// ─── Sync results from API-Sports ────────────────────────────────────────────
/**
 * API-Sports: 100 requests/day gratis. Registrarse en api-sports.io
 * League IDs: Premier League=39, La Liga=140, Bundesliga=78, Serie A=135, Ligue 1=61
 * World Cup=1, Copa América=9, UEFA Euro=4
 */
export async function syncResultsFromApiSports(
  tournamentId: string,
  apiKey: string,
  leagueId: string,
  season: string
): Promise<ImportResult> {
  const session = await verifySession()
  if (!(await verifyAdmin(tournamentId, session.userId))) {
    return { error: "Solo el admin puede sincronizar resultados" }
  }

  try {
    const url = `https://v3.football.api-sports.io/fixtures?league=${leagueId}&season=${season}&status=FT`
    const res = await fetch(url, {
      headers: { "x-apisports-key": apiKey },
      cache: "no-store",
    })
    if (!res.ok) return { error: `Error al conectar con API-Sports (${res.status})` }

    const data = await res.json()
    if (data.errors && Object.keys(data.errors).length > 0) {
      const msg = Object.values(data.errors).join(", ")
      return { error: `API-Sports: ${msg}` }
    }

    const fixtures: Record<string, unknown>[] = data.response ?? []
    if (fixtures.length === 0) return { success: true, updated: 0 }

    const matches = await prisma.match.findMany({
      where: { tournamentId, isFinished: false },
      include: { homeTeam: true, awayTeam: true },
    })

    let updated = 0
    for (const fixture of fixtures) {
      const goals = fixture.goals as { home: number | null; away: number | null }
      const teams = fixture.teams as { home: { name: string }; away: { name: string } }
      if (goals.home === null || goals.away === null) continue

      const match = matches.find((m) => {
        if (!m.homeTeam || !m.awayTeam) return false
        const h = normalize(m.homeTeam.name)
        const a = normalize(m.awayTeam.name)
        const fh = normalize(teams.home.name)
        const fa = normalize(teams.away.name)
        return (h.includes(fh) || fh.includes(h)) && (a.includes(fa) || fa.includes(a))
      })

      if (match) {
        const applied = await applyResult(match.id, goals.home, goals.away)
        if (applied) updated++
      }
    }

    revalidatePath(`/tournaments/${tournamentId}`)
    return { success: true, updated }
  } catch (e) {
    return { error: `Error de red: ${e instanceof Error ? e.message : String(e)}` }
  }
}

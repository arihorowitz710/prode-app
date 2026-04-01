/**
 * Genera los partidos de una jornada en formato liga (round-robin).
 * Algoritmo del "círculo girador": n-1 rondas para n equipos (par),
 * cada equipo se enfrenta a todos los demás exactamente una vez.
 */
export function generateLeagueRounds(teamIds: string[]): Array<Array<[string, string]>> {
  const ids = [...teamIds]
  if (ids.length % 2 !== 0) ids.push("BYE") // bye si impar
  const n = ids.length
  const rounds: Array<Array<[string, string]>> = []

  for (let round = 0; round < n - 1; round++) {
    const matches: Array<[string, string]> = []
    for (let i = 0; i < n / 2; i++) {
      const home = ids[i]
      const away = ids[n - 1 - i]
      if (home !== "BYE" && away !== "BYE") {
        matches.push([home, away])
      }
    }
    rounds.push(matches)
    // Rotar todos excepto el primero
    ids.splice(1, 0, ids.pop()!)
  }

  return rounds
}

/**
 * Genera las llaves de eliminación directa (bracket).
 * Retorna array de rondas. En cada ronda se listan los matches (pares de teamId o "TBD").
 * En la primera ronda los equipos están seedeados; el resto son TBD.
 */
export function generateKnockoutBracket(teamIds: string[]): Array<Array<[string, string]>> {
  // Ajustar al siguiente potencia de 2
  let size = 1
  while (size < teamIds.length) size *= 2

  const seeded = [...teamIds]
  while (seeded.length < size) seeded.push("BYE")

  const rounds: Array<Array<[string, string]>> = []
  const firstRound: Array<[string, string]> = []
  for (let i = 0; i < size; i += 2) {
    firstRound.push([seeded[i], seeded[i + 1]])
  }
  rounds.push(firstRound)

  // Rondas siguientes son TBD
  let matchesInRound = size / 4
  while (matchesInRound >= 1) {
    const round: Array<[string, string]> = []
    for (let i = 0; i < matchesInRound; i++) {
      round.push(["TBD", "TBD"])
    }
    rounds.push(round)
    matchesInRound = Math.floor(matchesInRound / 2)
  }

  return rounds
}

/**
 * Divide equipos en grupos de tamaño `groupSize`.
 * Los mezcla aleatoriamente antes de asignar.
 */
export function assignGroups(teamIds: string[], groupCount: number): string[][] {
  const shuffled = [...teamIds].sort(() => Math.random() - 0.5)
  const groups: string[][] = Array.from({ length: groupCount }, () => [])
  shuffled.forEach((id, i) => groups[i % groupCount].push(id))
  return groups
}

export const ROUND_NAMES: Record<number, string> = {
  1: "Final",
  2: "Semifinal",
  4: "Cuartos de final",
  8: "Octavos de final",
  16: "Dieciseisavos de final",
  32: "Treintaidosavos de final",
}

export function getRoundName(matchesInRound: number): string {
  return ROUND_NAMES[matchesInRound] ?? `Ronda de ${matchesInRound}`
}

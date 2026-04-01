import Link from "next/link"
import { verifySession } from "@/lib/dal"
import { getUserTournaments } from "@/app/actions/tournaments"
import { getStandings } from "@/app/actions/predictions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, Trophy } from "lucide-react"

const SPORT_LABELS: Record<string, string> = {
  FOOTBALL: "Fútbol", BASKETBALL: "Básquet", HOCKEY: "Hockey",
  TENNIS: "Tenis", VOLLEYBALL: "Vóley", F1: "F1", ESPORTS: "eSports", OTHER: "Otro",
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SETUP: { label: "Configurando", color: "text-muted-foreground" },
  OPEN: { label: "Abierto", color: "text-blue-600" },
  IN_PROGRESS: { label: "En curso", color: "text-green-600" },
  FINISHED: { label: "Finalizado", color: "text-muted-foreground" },
}

export default async function DashboardPage() {
  const session = await verifySession()
  const memberships = await getUserTournaments(session.userId)

  const standingsMap: Record<string, { position: number | null; points: number }> = {}
  for (const m of memberships) {
    const standings = await getStandings(m.tournamentId)
    const mine = standings.find((s) => s.userId === session.userId)
    standingsMap[m.tournamentId] = { position: mine?.position ?? null, points: mine?.points ?? 0 }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hola, @{session.username}!</h1>
          <p className="text-muted-foreground">Tus torneos activos</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/join" />}>
            <Users className="mr-2 h-4 w-4" />
            Unirse
          </Button>
          <Button render={<Link href="/tournaments/new" />}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo torneo
          </Button>
        </div>
      </div>

      {memberships.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold">Todavía no estás en ningún torneo</h2>
          <p className="text-muted-foreground">Creá uno nuevo o ingresá el código de uno existente</p>
          <div className="flex gap-2 justify-center">
            <Button render={<Link href="/tournaments/new" />}>Crear torneo</Button>
            <Button variant="outline" render={<Link href="/join" />}>Ingresar código</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {memberships.map((m) => {
            const t = m.tournament
            const statusInfo = STATUS_LABELS[t.status]
            const standing = standingsMap[m.tournamentId]
            return (
              <Link key={m.id} href={`/tournaments/${t.id}`}>
                <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-tight">{t.name}</CardTitle>
                      <Badge variant="outline" className="text-xs flex-shrink-0">
                        {SPORT_LABELS[t.league.sport] ?? t.league.sport}
                      </Badge>
                    </div>
                    <p className={`text-xs font-medium ${statusInfo.color}`}>{statusInfo.label}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {t._count.members} participantes
                      </div>
                      {standing.position !== null ? (
                        <span className="font-bold">
                          #{standing.position} · {standing.points} pts
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">Sin pronósticos aún</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

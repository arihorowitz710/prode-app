import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/session"
import { getTournamentDetail } from "@/app/actions/tournaments"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Trophy, Calendar } from "lucide-react"
import { CopyCodeButton } from "@/components/tournament/copy-code-button"

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  SETUP: { label: "Configurando", variant: "outline" },
  OPEN: { label: "Abierto", variant: "secondary" },
  IN_PROGRESS: { label: "En curso", variant: "default" },
  FINISHED: { label: "Finalizado", variant: "destructive" },
}

const FORMAT_LABELS: Record<string, string> = {
  LEAGUE_SINGLE: "Liga · Una rueda",
  LEAGUE_DOUBLE: "Liga · Doble rueda",
  KNOCKOUT_SINGLE: "Eliminación directa",
  KNOCKOUT_DOUBLE: "Doble eliminación",
  GROUP_KNOCKOUT: "Grupos + Llaves",
  GROUP_PLAYOFF: "Grupos + Playoff",
  SWISS: "Sistema Suizo",
}

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  if (!session) redirect("/login")

  const result = await getTournamentDetail(id, session.userId)
  if (!result) notFound()

  const { tournament, isAdmin } = result
  const statusInfo = STATUS_LABELS[tournament.status] ?? { label: tournament.status, variant: "outline" as const }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">{tournament.name}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{tournament.league.name}</span>
            <span>·</span>
            <span>{FORMAT_LABELS[tournament.format]}</span>
          </div>
        </div>
        <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Código para unirse</p>
              <p className="text-3xl font-mono font-bold tracking-widest">{tournament.code}</p>
            </div>
            <CopyCodeButton code={tournament.code} />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="rounds">
        <TabsList>
          <TabsTrigger value="rounds">
            <Calendar className="mr-1.5 h-3.5 w-3.5" /> Partidos
          </TabsTrigger>
          <TabsTrigger value="standings">
            <Trophy className="mr-1.5 h-3.5 w-3.5" /> Tabla
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="mr-1.5 h-3.5 w-3.5" /> Participantes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rounds" className="space-y-4 mt-4">
          <div className="flex gap-2">
            <Button render={<Link href={`/tournaments/${id}/predictions`} />}>
              Mis pronósticos
            </Button>
            {isAdmin && (
              <Button variant="outline" render={<Link href={`/tournaments/${id}/admin`} />}>
                Cargar resultados
              </Button>
            )}
          </div>

          {tournament.rounds.map((round) => (
            <Card key={round.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{round.name}</CardTitle>
                  {round.deadline && (
                    <span className="text-xs text-muted-foreground">
                      Cierre: {new Date(round.deadline).toLocaleDateString("es-AR", {
                        day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
                      })}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {round.matches.map((match) => {
                    const prediction = match.predictions[0]
                    return (
                      <div key={match.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                        <div className="flex items-center gap-3">
                          <span className="font-medium w-24 truncate text-right">
                            {match.homeTeam?.name ?? "TBD"}
                          </span>
                          <span className="text-muted-foreground">vs</span>
                          <span className="font-medium w-24 truncate">
                            {match.awayTeam?.name ?? "TBD"}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          {match.isFinished && match.homeScore !== null && match.awayScore !== null && (
                            <span className="font-bold tabular-nums">
                              {match.homeScore} - {match.awayScore}
                            </span>
                          )}
                          {prediction && (
                            <span className="text-xs text-muted-foreground tabular-nums">
                              Mi prode: {prediction.predictedHome} - {prediction.predictedAway}
                              {prediction.points !== null && (
                                <Badge variant="outline" className="ml-1 text-xs">+{prediction.points}pts</Badge>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="standings" className="mt-4">
          <Button variant="outline" className="mb-4" render={<Link href={`/tournaments/${id}/standings`} />}>
            Ver tabla completa
          </Button>
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                {tournament.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium">@{member.user.username}</span>
                    {member.role === "ADMIN" && (
                      <Badge variant="secondary" className="text-xs">Admin</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

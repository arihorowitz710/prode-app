import { notFound } from "next/navigation"
import Link from "next/link"
import { getLeague } from "@/app/actions/leagues"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Shield } from "lucide-react"

const SPORT_LABELS: Record<string, string> = {
  FOOTBALL: "Fútbol", BASKETBALL: "Básquet", HOCKEY: "Hockey",
  TENNIS: "Tenis", VOLLEYBALL: "Vóley", F1: "Fórmula 1", ESPORTS: "eSports", OTHER: "Otro",
}

const RESULT_TYPE_LABELS: Record<string, string> = {
  SCORE: "Marcador (ej: 2-1)",
  SETS: "Sets (ej: 2-1 sets)",
  RANKING: "Posiciones (ej: 1°, 2°, 3°...)",
}

export default async function LeaguePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const league = await getLeague(id)
  if (!league) notFound()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" render={<Link href="/leagues" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{league.name}</h1>
          <p className="text-sm text-muted-foreground">
            Por @{league.creator.username} · {SPORT_LABELS[league.sport] ?? league.sport}
          </p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge variant="outline">{SPORT_LABELS[league.sport] ?? league.sport}</Badge>
        <Badge variant="outline">{RESULT_TYPE_LABELS[league.resultType]}</Badge>
        {league.isPublic && <Badge variant="secondary">Pública</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4" />
            {league.teams.length} equipos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {league.teams.map((team) => (
              <div key={team.id} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                {team.logoUrl ? (
                  <img src={team.logoUrl} alt={team.name} className="h-5 w-5 object-contain" />
                ) : (
                  <div className="h-5 w-5 rounded-full bg-muted" />
                )}
                {team.name}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" render={<Link href={`/tournaments/new?leagueId=${league.id}`} />}>
        Usar esta liga en un torneo
      </Button>
    </div>
  )
}

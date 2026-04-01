import Link from "next/link"
import { getPublicLeagues } from "@/app/actions/leagues"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Users } from "lucide-react"

const SPORT_LABELS: Record<string, string> = {
  FOOTBALL: "Fútbol", BASKETBALL: "Básquet", HOCKEY: "Hockey",
  TENNIS: "Tenis", VOLLEYBALL: "Vóley", F1: "Fórmula 1", ESPORTS: "eSports", OTHER: "Otro",
}

export default async function LeaguesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const leagues = await getPublicLeagues(q)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ligas</h1>
          <p className="text-muted-foreground">Repositorio de ligas públicas para usar en tus torneos</p>
        </div>
        <Button render={<Link href="/leagues/new" />}>
          <Plus className="mr-2 h-4 w-4" />
          Crear liga
        </Button>
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar liga..."
          className="flex h-9 w-full max-w-sm rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
        />
        <Button type="submit" variant="secondary" size="sm">Buscar</Button>
      </form>

      {leagues.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          No hay ligas públicas todavía.{" "}
          <Link href="/leagues/new" className="underline">¡Creá la primera!</Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leagues.map((league) => (
            <Link key={league.id} href={`/leagues/${league.id}`}>
              <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{league.name}</CardTitle>
                    <Badge variant="secondary">{SPORT_LABELS[league.sport] ?? league.sport}</Badge>
                  </div>
                  <CardDescription>Por @{league.creator.username}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="h-3.5 w-3.5" />
                    {league._count.teams} equipos
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

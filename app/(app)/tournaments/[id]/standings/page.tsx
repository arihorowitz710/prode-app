import { notFound, redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { getStandings } from "@/app/actions/predictions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal } from "lucide-react"

const MEDAL_ICONS: Record<number, React.ReactNode> = {
  1: <Trophy className="h-4 w-4 text-yellow-500" />,
  2: <Medal className="h-4 w-4 text-gray-400" />,
  3: <Medal className="h-4 w-4 text-amber-600" />,
}

export default async function StandingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  if (!session) redirect("/login")

  const [standings, tournament] = await Promise.all([
    getStandings(id),
    prisma.tournament.findUnique({ where: { id }, select: { name: true } }),
  ])

  if (!tournament) notFound()

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h2 className="text-2xl font-bold">Tabla de posiciones</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{tournament.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {standings.map((s, i) => {
              const pos = i + 1
              const isMe = s.userId === session.userId
              return (
                <div
                  key={s.id}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isMe ? "bg-primary/10 font-semibold" : ""}`}
                >
                  <span className="w-6 flex items-center justify-center">
                    {MEDAL_ICONS[pos] ?? <span className="text-muted-foreground">{pos}</span>}
                  </span>
                  <span className="flex-1">
                    @{s.user.username}
                    {isMe && <Badge variant="outline" className="ml-2 text-xs">Vos</Badge>}
                  </span>
                  <div className="flex items-center gap-3 text-right">
                    <span className="text-xs text-muted-foreground">{s.exactScores}✓✓ {s.correctResults}✓</span>
                    <span className="font-bold tabular-nums w-12">{s.points} pts</span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

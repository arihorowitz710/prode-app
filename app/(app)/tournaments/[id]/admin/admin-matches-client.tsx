"use client"

import { useState, useTransition } from "react"
import { submitMatchResult } from "@/app/actions/predictions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { CheckCircle } from "lucide-react"

type AdminMatch = {
  id: string
  homeTeam: { name: string } | null
  awayTeam: { name: string } | null
  homeScore: number | null
  awayScore: number | null
  isFinished: boolean
}

type AdminRound = {
  id: string
  name: string
  matches: AdminMatch[]
}

function AdminMatchRow({ match }: { match: AdminMatch }) {
  const [home, setHome] = useState(match.homeScore?.toString() ?? "")
  const [away, setAway] = useState(match.awayScore?.toString() ?? "")
  const [isPending, startTransition] = useTransition()

  function submit() {
    if (home === "" || away === "") return
    startTransition(async () => {
      const result = await submitMatchResult(match.id, Number(home), Number(away))
      if ("error" in result && result.error) {
        toast.error(result.error)
      } else {
        toast.success("Resultado guardado y puntos calculados")
      }
    })
  }

  return (
    <div className="flex items-center gap-3 rounded-md border px-3 py-2">
      <span className="font-medium flex-1 text-right text-sm truncate">
        {match.homeTeam?.name ?? "TBD"}
      </span>
      <div className="flex items-center gap-1.5">
        <Input
          type="number"
          min={0}
          max={99}
          value={home}
          onChange={(e) => setHome(e.target.value)}
          disabled={match.isFinished || isPending}
          className="w-12 text-center tabular-nums"
        />
        <span className="text-muted-foreground font-bold">-</span>
        <Input
          type="number"
          min={0}
          max={99}
          value={away}
          onChange={(e) => setAway(e.target.value)}
          disabled={match.isFinished || isPending}
          className="w-12 text-center tabular-nums"
        />
      </div>
      <span className="font-medium flex-1 text-sm truncate">
        {match.awayTeam?.name ?? "TBD"}
      </span>
      {match.isFinished ? (
        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
      ) : (
        <Button
          size="sm"
          onClick={submit}
          disabled={isPending || home === "" || away === ""}
        >
          {isPending ? "..." : "Cargar"}
        </Button>
      )}
    </div>
  )
}

export function AdminMatchesClient({
  rounds,
  tournamentId,
}: {
  rounds: AdminRound[]
  tournamentId: string
}) {
  const finishedCount = rounds.flatMap((r) => r.matches).filter((m) => m.isFinished).length
  const totalCount = rounds.flatMap((r) => r.matches).length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Cargar resultados</h2>
        <p className="text-muted-foreground text-sm">
          {finishedCount} de {totalCount} partidos cargados
        </p>
      </div>

      {rounds.map((round) => (
        <Card key={round.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{round.name}</CardTitle>
              <Badge variant="outline" className="text-xs">
                {round.matches.filter((m) => m.isFinished).length}/{round.matches.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {round.matches.map((match) => (
              <AdminMatchRow key={match.id} match={match} />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

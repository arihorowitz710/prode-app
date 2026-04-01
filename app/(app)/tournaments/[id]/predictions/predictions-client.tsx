"use client"

import { useState, useTransition } from "react"
import { savePrediction } from "@/app/actions/predictions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

type MatchWithPredictions = {
  id: string
  homeTeam: { name: string } | null
  awayTeam: { name: string } | null
  homeScore: number | null
  awayScore: number | null
  isFinished: boolean
  predictions: Array<{
    predictedHome: number | null
    predictedAway: number | null
    points: number | null
  }>
}

type RoundWithMatches = {
  id: string
  name: string
  deadline: Date | null
  matches: MatchWithPredictions[]
}

function PredictionRow({
  match,
  initialHome,
  initialAway,
}: {
  match: MatchWithPredictions
  initialHome: number | null
  initialAway: number | null
}) {
  const [home, setHome] = useState(initialHome?.toString() ?? "")
  const [away, setAway] = useState(initialAway?.toString() ?? "")
  const [isPending, startTransition] = useTransition()

  function save() {
    if (home === "" || away === "") return
    startTransition(async () => {
      const result = await savePrediction(match.id, Number(home), Number(away))
      if ("error" in result && result.error) {
        toast.error(result.error)
      } else {
        toast.success("Pronóstico guardado")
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
      {!match.isFinished && (
        <Button
          size="sm"
          variant="outline"
          onClick={save}
          disabled={isPending || home === "" || away === ""}
        >
          {isPending ? "..." : "Guardar"}
        </Button>
      )}
      {match.isFinished && match.homeScore !== null && (
        <Badge variant="outline" className="text-xs tabular-nums">
          {match.homeScore}-{match.awayScore}
          {match.predictions[0]?.points !== null && match.predictions[0]?.points !== undefined && (
            <span className="ml-1 text-primary">+{match.predictions[0].points}pts</span>
          )}
        </Badge>
      )}
    </div>
  )
}

export function PredictionsClient({
  rounds,
  tournamentId,
}: {
  rounds: RoundWithMatches[]
  tournamentId: string
}) {
  const now = new Date()

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Mis pronósticos</h2>
      {rounds.map((round) => {
        const isDeadlinePassed = round.deadline ? now > new Date(round.deadline) : false
        return (
          <Card key={round.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{round.name}</CardTitle>
                <div className="flex items-center gap-2">
                  {round.deadline && (
                    <span className="text-xs text-muted-foreground">
                      {isDeadlinePassed
                        ? "Cerrado"
                        : `Cierre: ${new Date(round.deadline).toLocaleDateString("es-AR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`}
                    </span>
                  )}
                  {isDeadlinePassed && (
                    <Badge variant="destructive" className="text-xs">
                      Cerrado
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {round.matches.map((match) => (
                <PredictionRow
                  key={match.id}
                  match={match}
                  initialHome={match.predictions[0]?.predictedHome ?? null}
                  initialAway={match.predictions[0]?.predictedAway ?? null}
                />
              ))}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

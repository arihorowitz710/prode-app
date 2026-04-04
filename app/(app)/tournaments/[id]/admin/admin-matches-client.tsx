"use client"

import { useState, useTransition } from "react"
import { submitMatchResult } from "@/app/actions/predictions"
import {
  importFixturesFromJson,
  importFixturesFromTheSportsDB,
  syncResultsFromTheSportsDB,
  syncResultsFromApiSports,
} from "@/app/actions/fixtures"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { CheckCircle, Upload, RefreshCw, ClipboardList } from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Match row ────────────────────────────────────────────────────────────────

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
          type="number" min={0} max={99} value={home}
          onChange={(e) => setHome(e.target.value)}
          disabled={match.isFinished || isPending}
          className="w-12 text-center tabular-nums"
        />
        <span className="text-muted-foreground font-bold">-</span>
        <Input
          type="number" min={0} max={99} value={away}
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
        <Button size="sm" onClick={submit} disabled={isPending || home === "" || away === ""}>
          {isPending ? "..." : "Cargar"}
        </Button>
      )}
    </div>
  )
}

// ─── Import Fixture Tab ───────────────────────────────────────────────────────

function ImportFixtureTab({ tournamentId }: { tournamentId: string }) {
  const [source, setSource] = useState<"json" | "sportsdb">("sportsdb")
  const [json, setJson] = useState("")
  const [leagueId, setLeagueId] = useState("")
  const [season, setSeason] = useState("")
  const [isPending, startTransition] = useTransition()

  function handleImport() {
    startTransition(async () => {
      let result
      if (source === "json") {
        result = await importFixturesFromJson(tournamentId, json)
      } else {
        result = await importFixturesFromTheSportsDB(tournamentId, leagueId, season)
      }
      if (result.error) {
        toast.error(result.error)
      } else {
        let msg = `${result.imported} partido${result.imported !== 1 ? "s" : ""} importado${result.imported !== 1 ? "s" : ""}`
        if (result.notFound && result.notFound.length > 0) {
          msg += `. No encontrados: ${result.notFound.join(", ")}`
        }
        toast.success(msg)
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Source selector */}
      <div className="flex gap-2">
        <Button
          type="button" size="sm"
          variant={source === "sportsdb" ? "default" : "outline"}
          onClick={() => setSource("sportsdb")}
        >
          TheSportsDB
        </Button>
        <Button
          type="button" size="sm"
          variant={source === "json" ? "default" : "outline"}
          onClick={() => setSource("json")}
        >
          JSON manual
        </Button>
      </div>

      {source === "sportsdb" && (
        <div className="space-y-3">
          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">TheSportsDB — gratuito, sin API key</p>
            <p>IDs de ligas más comunes:</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono">
              <span>World Cup → <strong>4429</strong></span>
              <span>Copa América → <strong>4432</strong></span>
              <span>UEFA Euro → <strong>4502</strong></span>
              <span>Premier League → <strong>4328</strong></span>
              <span>La Liga → <strong>4335</strong></span>
              <span>Bundesliga → <strong>4331</strong></span>
              <span>Serie A → <strong>4332</strong></span>
              <span>Ligue 1 → <strong>4334</strong></span>
            </div>
            <p>Temporada: <strong>2024</strong> para torneos, <strong>2024-2025</strong> para ligas</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>ID de liga</Label>
              <Input placeholder="4429" value={leagueId} onChange={(e) => setLeagueId(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Temporada</Label>
              <Input placeholder="2026" value={season} onChange={(e) => setSeason(e.target.value)} />
            </div>
          </div>
          <Button
            type="button" className="w-full"
            disabled={isPending || !leagueId || !season}
            onClick={handleImport}
          >
            <Upload className="mr-2 h-4 w-4" />
            {isPending ? "Importando..." : "Importar fixture"}
          </Button>
        </div>
      )}

      {source === "json" && (
        <div className="space-y-3">
          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Formato JSON esperado:</p>
            <pre className="text-xs overflow-x-auto">{`[
  { "round": "Grupo A", "home": "Argentina", "away": "Marruecos", "date": "2026-06-14" },
  { "round": "Grupo A", "home": "USA", "away": "México", "date": "2026-06-14T21:00" },
  { "round": "Semifinal", "home": "Argentina", "away": "Francia" }
]`}</pre>
            <p>Los nombres deben coincidir aproximadamente con los equipos del torneo.</p>
          </div>
          <div className="space-y-1">
            <Label>JSON del fixture</Label>
            <textarea
              className="w-full min-h-[160px] rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder='[{ "round": "Grupo A", "home": "Argentina", "away": "Marruecos" }]'
              value={json}
              onChange={(e) => setJson(e.target.value)}
            />
          </div>
          <Button
            type="button" className="w-full"
            disabled={isPending || !json.trim()}
            onClick={handleImport}
          >
            <Upload className="mr-2 h-4 w-4" />
            {isPending ? "Importando..." : "Importar fixture"}
          </Button>
        </div>
      )}
    </div>
  )
}

// ─── Sync Results Tab ─────────────────────────────────────────────────────────

function SyncResultsTab({ tournamentId }: { tournamentId: string }) {
  const [source, setSource] = useState<"sportsdb" | "apisports">("sportsdb")
  const [leagueId, setLeagueId] = useState("")
  const [season, setSeason] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [isPending, startTransition] = useTransition()

  function handleSync() {
    startTransition(async () => {
      let result
      if (source === "sportsdb") {
        result = await syncResultsFromTheSportsDB(tournamentId, leagueId, season)
      } else {
        result = await syncResultsFromApiSports(tournamentId, apiKey, leagueId, season)
      }
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(`${result.updated} resultado${result.updated !== 1 ? "s" : ""} actualizado${result.updated !== 1 ? "s" : ""}`)
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          type="button" size="sm"
          variant={source === "sportsdb" ? "default" : "outline"}
          onClick={() => setSource("sportsdb")}
        >
          TheSportsDB (gratis)
        </Button>
        <Button
          type="button" size="sm"
          variant={source === "apisports" ? "default" : "outline"}
          onClick={() => setSource("apisports")}
        >
          API-Sports (100/día)
        </Button>
      </div>

      {source === "sportsdb" && (
        <div className="space-y-3">
          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
            <p>Sincroniza los resultados de partidos terminados desde TheSportsDB. Usá los mismos IDs que en "Importar fixture".</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>ID de liga</Label>
              <Input placeholder="4429" value={leagueId} onChange={(e) => setLeagueId(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Temporada</Label>
              <Input placeholder="2026" value={season} onChange={(e) => setSeason(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {source === "apisports" && (
        <div className="space-y-3">
          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">API-Sports — 100 requests/día gratis</p>
            <p>Registrate en <strong>api-sports.io</strong> para obtener tu clave gratuita.</p>
            <p>IDs: World Cup=<strong>1</strong>, Copa América=<strong>9</strong>, UEFA Euro=<strong>4</strong>, Premier League=<strong>39</strong>, La Liga=<strong>140</strong></p>
          </div>
          <div className="space-y-1">
            <Label>API Key</Label>
            <Input placeholder="tu-api-key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>ID de liga</Label>
              <Input placeholder="1" value={leagueId} onChange={(e) => setLeagueId(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Temporada</Label>
              <Input placeholder="2026" value={season} onChange={(e) => setSeason(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      <Button
        type="button" className="w-full"
        disabled={isPending || !leagueId || !season || (source === "apisports" && !apiKey)}
        onClick={handleSync}
      >
        <RefreshCw className="mr-2 h-4 w-4" />
        {isPending ? "Sincronizando..." : "Sincronizar resultados"}
      </Button>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

type Tab = "resultados" | "fixture" | "sync"

export function AdminMatchesClient({
  rounds,
  tournamentId,
}: {
  rounds: AdminRound[]
  tournamentId: string
}) {
  const [tab, setTab] = useState<Tab>("resultados")
  const finishedCount = rounds.flatMap((r) => r.matches).filter((m) => m.isFinished).length
  const totalCount = rounds.flatMap((r) => r.matches).length

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "resultados", label: "Resultados", icon: <ClipboardList className="h-4 w-4" /> },
    { id: "fixture", label: "Importar fixture", icon: <Upload className="h-4 w-4" /> },
    { id: "sync", label: "Sincronizar", icon: <RefreshCw className="h-4 w-4" /> },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Panel admin</h2>
        <p className="text-muted-foreground text-sm">
          {finishedCount} de {totalCount} partidos cargados
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t.id ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Resultados */}
      {tab === "resultados" && (
        <div className="space-y-4">
          {rounds.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              No hay partidos todavía. Importá un fixture primero.
            </p>
          )}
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
      )}

      {/* Tab: Importar fixture */}
      {tab === "fixture" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Importar fixture</CardTitle>
            <p className="text-sm text-muted-foreground">
              Carga los emparejamientos desde una fuente externa o pegando un JSON.
              Los equipos se buscan por nombre — no hace falta que coincidan exactamente.
            </p>
          </CardHeader>
          <CardContent>
            <ImportFixtureTab tournamentId={tournamentId} />
          </CardContent>
        </Card>
      )}

      {/* Tab: Sincronizar resultados */}
      {tab === "sync" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sincronizar resultados</CardTitle>
            <p className="text-sm text-muted-foreground">
              Importa los resultados de partidos ya jugados desde una API externa.
              Los puntos se calculan automáticamente para todos los pronósticos.
            </p>
          </CardHeader>
          <CardContent>
            <SyncResultsTab tournamentId={tournamentId} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

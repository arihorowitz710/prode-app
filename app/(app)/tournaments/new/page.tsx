"use client"

import { useActionState, useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { createTournament } from "@/app/actions/tournaments"
import { getLeague } from "@/app/actions/leagues"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ArrowRight, Check, Trophy, Shield, Settings, Star } from "lucide-react"

const FORMAT_OPTIONS = [
  { value: "LEAGUE_SINGLE", label: "Liga - Una rueda", desc: "Todos contra todos (ida)", icon: "🔄" },
  { value: "LEAGUE_DOUBLE", label: "Liga - Doble rueda", desc: "Todos contra todos (ida y vuelta)", icon: "🔁" },
  { value: "KNOCKOUT_SINGLE", label: "Eliminación directa", desc: "Copa / llaves simples", icon: "⚡" },
  { value: "KNOCKOUT_DOUBLE", label: "Doble eliminación", desc: "Perdés dos veces para quedar afuera", icon: "🛡️" },
  { value: "GROUP_KNOCKOUT", label: "Grupos + Llaves", desc: "Fase de grupos y eliminación (estilo Champions)", icon: "🏆" },
  { value: "GROUP_PLAYOFF", label: "Grupos + Playoff", desc: "Grupos y playoffs (estilo Mundial)", icon: "🌍" },
  { value: "SWISS", label: "Sistema Suizo", desc: "Por puntos, sin eliminación (estilo F1)", icon: "🎯" },
]

type LeagueInfo = {
  id: string
  name: string
  sport: string
  teams: Array<{ id: string; name: string; logoUrl?: string | null }>
}

const STEPS = ["Liga", "Equipos", "Formato", "Puntuación"]

function NewTournamentPage() {
  const searchParams = useSearchParams()
  const preselectedLeagueId = searchParams.get("leagueId")

  const [state, action, pending] = useActionState(createTournament, null)
  const [step, setStep] = useState(preselectedLeagueId ? 1 : 0)
  const [league, setLeague] = useState<LeagueInfo | null>(null)
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const [format, setFormat] = useState("LEAGUE_SINGLE")
  const [name, setName] = useState("")
  const [points, setPoints] = useState({ exactScore: 3, correctResult: 1, correctAdvancer: 2, bonus: 5 })
  const [groupCount, setGroupCount] = useState(4)
  const [loadingLeague, setLoadingLeague] = useState(false)
  const [leagueIdInput, setLeagueIdInput] = useState(preselectedLeagueId ?? "")

  const needsGroups = format === "GROUP_KNOCKOUT" || format === "GROUP_PLAYOFF"
  const needsAdvancer = format.includes("KNOCKOUT") || format.includes("GROUP")

  useEffect(() => {
    if (preselectedLeagueId) {
      loadLeague(preselectedLeagueId)
    }
  }, [preselectedLeagueId])

  async function loadLeague(id: string) {
    setLoadingLeague(true)
    try {
      const data = await getLeague(id)
      if (data) {
        setLeague({ id: data.id, name: data.name, sport: data.sport, teams: data.teams })
        setSelectedTeamIds(data.teams.map((t) => t.id))
      }
    } finally {
      setLoadingLeague(false)
    }
  }

  function toggleTeam(id: string) {
    setSelectedTeamIds((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id])
  }

  const stepIcon = [<Shield key={0} className="h-4 w-4" />, <Shield key={1} className="h-4 w-4" />, <Trophy key={2} className="h-4 w-4" />, <Settings key={3} className="h-4 w-4" />]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Crear torneo</h1>
        <p className="text-muted-foreground">Configurá tu torneo en {STEPS.length} pasos</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-colors ${i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : stepIcon[i]}
              {s}
            </div>
            {i < STEPS.length - 1 && <div className={`h-px flex-1 min-w-4 transition-colors ${i < step ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      {/* Step 0: Elegir liga */}
      {step === 0 && (
        <Card>
          <CardHeader><CardTitle>Elegí una liga</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Buscá una liga existente o{" "}
              <Link href="/leagues/new" className="underline">creá una nueva</Link>.
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="ID o URL de la liga..."
                value={leagueIdInput}
                onChange={(e) => setLeagueIdInput(e.target.value)}
              />
              <Button
                type="button"
                variant="secondary"
                disabled={loadingLeague || !leagueIdInput}
                onClick={() => loadLeague(leagueIdInput.split("/").pop()!)}
              >
                Cargar
              </Button>
            </div>
            <Button variant="outline" className="w-full" render={<Link href="/leagues" />}>
              Ver repositorio de ligas
            </Button>
            {league && (
              <div className="rounded-lg border p-4 space-y-2">
                <p className="font-medium">{league.name}</p>
                <p className="text-sm text-muted-foreground">{league.teams.length} equipos · {league.sport}</p>
                <Button type="button" className="w-full" onClick={() => setStep(1)}>
                  Usar esta liga <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 1: Seleccionar equipos */}
      {step === 1 && league && (
        <Card>
          <CardHeader>
            <CardTitle>Seleccioná los equipos</CardTitle>
            <p className="text-sm text-muted-foreground">
              Liga: <strong>{league.name}</strong> · {selectedTeamIds.length} seleccionados
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedTeamIds(league.teams.map((t) => t.id))}>
                Seleccionar todos
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedTeamIds([])}>
                Limpiar
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {league.teams.map((team) => {
                const selected = selectedTeamIds.includes(team.id)
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => toggleTeam(team.id)}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm text-left transition-colors ${selected ? "border-primary bg-primary/5" : "hover:border-muted-foreground"}`}
                  >
                    {team.logoUrl ? (
                      <img src={team.logoUrl} alt={team.name} className="h-5 w-5 object-contain" />
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-muted flex-shrink-0" />
                    )}
                    <span className="truncate">{team.name}</span>
                    {selected && <Check className="ml-auto h-3.5 w-3.5 flex-shrink-0 text-primary" />}
                  </button>
                )
              })}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(0)}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Atrás
              </Button>
              <Button type="button" disabled={selectedTeamIds.length < 2} onClick={() => setStep(2)} className="flex-1">
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Formato */}
      {step === 2 && (
        <Card>
          <CardHeader><CardTitle>Elegí el formato del torneo</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFormat(opt.value)}
                  className={`w-full flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${format === opt.value ? "border-primary bg-primary/5" : "hover:border-muted-foreground"}`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <div>
                    <p className="font-medium text-sm">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                  {format === opt.value && <Check className="ml-auto h-4 w-4 text-primary flex-shrink-0 mt-0.5" />}
                </button>
              ))}
            </div>

            {needsGroups && (
              <div className="space-y-2">
                <Label>Cantidad de grupos</Label>
                <Input
                  type="number"
                  min={2}
                  max={16}
                  value={groupCount}
                  onChange={(e) => setGroupCount(Number(e.target.value))}
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Atrás
              </Button>
              <Button type="button" onClick={() => setStep(3)} className="flex-1">
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Puntuación + nombre */}
      {step === 3 && (
        <form action={action} className="space-y-4">
          <input type="hidden" name="leagueId" value={league?.id ?? ""} />
          <input type="hidden" name="format" value={format} />
          <input type="hidden" name="teamIds" value={JSON.stringify(selectedTeamIds)} />
          <input type="hidden" name="pointsExactScore" value={points.exactScore} />
          <input type="hidden" name="pointsCorrectResult" value={points.correctResult} />
          <input type="hidden" name="pointsCorrectAdvancer" value={points.correctAdvancer} />
          <input type="hidden" name="pointsBonus" value={points.bonus} />
          {needsGroups && <input type="hidden" name="groupCount" value={groupCount} />}

          <Card>
            <CardHeader><CardTitle>Nombre del torneo</CardTitle></CardHeader>
            <CardContent>
              <Input
                name="name"
                placeholder="Prode Champions 2025"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-4 w-4" /> Reglas de puntuación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Resultado exacto</Label>
                  <Input
                    type="number" min={0} max={20}
                    value={points.exactScore}
                    onChange={(e) => setPoints((p) => ({ ...p, exactScore: Number(e.target.value) }))}
                  />
                  <p className="text-xs text-muted-foreground">Puntos por adivinar el marcador exacto</p>
                </div>
                <div className="space-y-2">
                  <Label>Resultado correcto</Label>
                  <Input
                    type="number" min={0} max={20}
                    value={points.correctResult}
                    onChange={(e) => setPoints((p) => ({ ...p, correctResult: Number(e.target.value) }))}
                  />
                  <p className="text-xs text-muted-foreground">Puntos por adivinar ganador/empate</p>
                </div>
                {needsAdvancer && (
                  <div className="space-y-2">
                    <Label>Clasificado correcto</Label>
                    <Input
                      type="number" min={0} max={20}
                      value={points.correctAdvancer}
                      onChange={(e) => setPoints((p) => ({ ...p, correctAdvancer: Number(e.target.value) }))}
                    />
                    <p className="text-xs text-muted-foreground">Puntos por adivinar quién pasa de ronda</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Bonus final</Label>
                  <Input
                    type="number" min={0} max={50}
                    value={points.bonus}
                    onChange={(e) => setPoints((p) => ({ ...p, bonus: Number(e.target.value) }))}
                  />
                  <p className="text-xs text-muted-foreground">Bonus extra por acertar la final</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {state?.message && <p className="text-sm text-destructive">{state.message}</p>}

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Atrás
            </Button>
            <Button type="submit" disabled={pending || !name} className="flex-1">
              {pending ? "Creando torneo..." : "Crear torneo 🏆"}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

// Wrapper with Suspense (required for useSearchParams in Next.js)
export default function NewTournamentPageWrapper() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Cargando...</div>}>
      <NewTournamentPage />
    </Suspense>
  )
}

"use client"

import { useActionState, useState } from "react"
import { createLeague } from "@/app/actions/leagues"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2 } from "lucide-react"

const SPORTS = [
  { value: "FOOTBALL", label: "Fútbol" },
  { value: "BASKETBALL", label: "Básquet" },
  { value: "HOCKEY", label: "Hockey" },
  { value: "TENNIS", label: "Tenis" },
  { value: "VOLLEYBALL", label: "Vóley" },
  { value: "F1", label: "Fórmula 1" },
  { value: "ESPORTS", label: "eSports" },
  { value: "OTHER", label: "Otro" },
]

const RESULT_TYPES = [
  { value: "SCORE", label: "Marcador (ej: 2-1)" },
  { value: "SETS", label: "Sets (ej: 2-1 sets)" },
  { value: "RANKING", label: "Posiciones (ej: 1°, 2°, 3°...)" },
]

export default function NewLeaguePage() {
  const [state, action, pending] = useActionState(createLeague, null)
  const [sport, setSport] = useState("FOOTBALL")
  const [resultType, setResultType] = useState("SCORE")
  const [isPublic, setIsPublic] = useState(true)
  const [teams, setTeams] = useState([{ name: "", logoUrl: "" }, { name: "", logoUrl: "" }])

  function addTeam() {
    setTeams((t) => [...t, { name: "", logoUrl: "" }])
  }

  function removeTeam(index: number) {
    if (teams.length <= 2) return
    setTeams((t) => t.filter((_, i) => i !== index))
  }

  function updateTeam(index: number, field: "name" | "logoUrl", value: string) {
    setTeams((t) => t.map((team, i) => (i === index ? { ...team, [field]: value } : team)))
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Crear liga</h1>
        <p className="text-muted-foreground">Creá una colección de equipos para usar en torneos</p>
      </div>

      <form action={action} className="space-y-6">
        <input type="hidden" name="sport" value={sport} />
        <input type="hidden" name="resultType" value={resultType} />
        <input type="hidden" name="isPublic" value={String(isPublic)} />
        {teams.map((team, i) => (
          <span key={i}>
            <input type="hidden" name={`team_${i}_name`} value={team.name} />
            <input type="hidden" name={`team_${i}_logo`} value={team.logoUrl} />
          </span>
        ))}

        <Card>
          <CardHeader><CardTitle>Información de la liga</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la liga</Label>
              <Input id="name" name="name" placeholder="Premier League 2025" required />
              {state?.errors?.name && (
                <p className="text-sm text-destructive">{state.errors.name[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Deporte</Label>
                <Select value={sport} onValueChange={(v) => v !== null && setSport(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SPORTS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tipo de resultado</Label>
                <Select value={resultType} onValueChange={(v) => v !== null && setResultType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESULT_TYPES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isPublicCheck"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 rounded border"
              />
              <Label htmlFor="isPublicCheck">Liga pública (visible en el repositorio)</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Equipos ({teams.length})</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addTeam}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Agregar
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {teams.map((team, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Nombre</Label>
                  <Input
                    placeholder={`Equipo ${i + 1}`}
                    value={team.name}
                    onChange={(e) => updateTeam(i, "name", e.target.value)}
                    required
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Logo URL (opcional)</Label>
                  <Input
                    placeholder="https://..."
                    value={team.logoUrl}
                    onChange={(e) => updateTeam(i, "logoUrl", e.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeTeam(i)}
                  disabled={teams.length <= 2}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {state?.message && (
          <p className="text-sm text-destructive">{state.message}</p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Creando liga..." : "Crear liga"}
        </Button>
      </form>
    </div>
  )
}

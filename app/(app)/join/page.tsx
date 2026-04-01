"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { joinTournament } from "@/app/actions/tournaments"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users } from "lucide-react"

export default function JoinPage() {
  const router = useRouter()
  const [code, setCode] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    setError(null)
    startTransition(async () => {
      const result = await joinTournament(code.trim())
      if ("error" in result) {
        setError(result.error ?? "Error desconocido")
      } else {
        router.push(`/tournaments/${result.tournamentId}`)
      }
    })
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <CardTitle>Unirse a un torneo</CardTitle>
          </div>
          <CardDescription>
            Ingresá el código que te compartió el organizador del torneo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Código del torneo</Label>
              <Input
                id="code"
                placeholder="ABC123"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center text-2xl font-mono tracking-widest uppercase"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={isPending || code.length !== 6} className="w-full">
              {isPending ? "Buscando torneo..." : "Unirse"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

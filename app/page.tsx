import Link from "next/link"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { Button } from "@/components/ui/button"
import { Trophy, Users, Shield, Star } from "lucide-react"

export default async function LandingPage() {
  const session = await getSession()
  if (session) redirect("/dashboard")

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Trophy className="h-5 w-5 text-primary" />
            Prode
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" render={<Link href="/login" />}>Iniciar sesión</Button>
            <Button render={<Link href="/register" />}>Registrarse</Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16 space-y-12">
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-5xl font-extrabold tracking-tight">
            El prode de tus amigos, <span className="text-primary">hecho en serio</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Creá torneos de pronósticos deportivos, elegí el formato, personalizá la puntuación y competí con quien quieras.
          </p>
          <div className="flex gap-3 justify-center">
            <Button size="lg" render={<Link href="/register" />}>Empezar gratis</Button>
            <Button size="lg" variant="outline" render={<Link href="/join" />}>Tengo un código</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl">
          {[
            { icon: <Users className="h-6 w-6" />, title: "Grupos privados", desc: "Cada grupo crea su propio torneo con código único" },
            { icon: <Trophy className="h-6 w-6" />, title: "Múltiples formatos", desc: "Liga, copa, grupos + eliminatoria, sistema suizo" },
            { icon: <Shield className="h-6 w-6" />, title: "Ligas de equipos", desc: "Repositorio público de ligas para reutilizar" },
            { icon: <Star className="h-6 w-6" />, title: "Puntuación custom", desc: "Definís cuántos puntos vale cada pronóstico" },
          ].map((f) => (
            <div key={f.title} className="space-y-2 rounded-xl border p-4 text-left">
              <div className="text-primary">{f.icon}</div>
              <p className="font-semibold text-sm">{f.title}</p>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

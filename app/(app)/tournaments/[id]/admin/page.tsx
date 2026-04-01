import { notFound, redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getTournamentDetail } from "@/app/actions/tournaments"
import { AdminMatchesClient } from "./admin-matches-client"

export default async function AdminPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  if (!session) redirect("/login")

  const result = await getTournamentDetail(id, session.userId)
  if (!result || !result.isAdmin) notFound()

  return <AdminMatchesClient rounds={result.tournament.rounds} tournamentId={id} />
}

import { notFound, redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getTournamentDetail } from "@/app/actions/tournaments"
import { PredictionsClient } from "./predictions-client"

export default async function PredictionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  if (!session) redirect("/login")

  const result = await getTournamentDetail(id, session.userId)
  if (!result) notFound()

  return (
    <PredictionsClient
      rounds={result.tournament.rounds}
      tournamentId={id}
    />
  )
}

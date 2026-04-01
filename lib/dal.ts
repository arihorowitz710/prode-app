import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"

export const verifySession = cache(async () => {
  const session = await getSession()
  if (!session?.userId) redirect("/login")
  return session
})

export const getCurrentUser = cache(async () => {
  const session = await verifySession()
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, username: true, email: true },
  })
})

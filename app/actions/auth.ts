"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createSession, deleteSession } from "@/lib/session"

const RegisterSchema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guión bajo"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export type AuthState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function register(state: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = RegisterSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { username, email, password } = parsed.data

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true, username: true },
  })

  if (existing) {
    if (existing.email === email) return { message: "Este email ya está registrado" }
    return { message: "Este nombre de usuario ya está en uso" }
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { username, email, passwordHash },
  })

  await createSession(user.id, user.username)
  redirect("/dashboard")
}

export async function login(state: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { email, password } = parsed.data

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return { message: "Email o contraseña incorrectos" }

  const isValid = await bcrypt.compare(password, user.passwordHash)
  if (!isValid) return { message: "Email o contraseña incorrectos" }

  await createSession(user.id, user.username)
  redirect("/dashboard")
}

export async function logout() {
  await deleteSession()
  redirect("/login")
}

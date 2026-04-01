import Link from "next/link"
import { Trophy } from "lucide-react"
import { getSession } from "@/lib/session"
import { logout } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export async function Navbar() {
  const session = await getSession()

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
          <Trophy className="h-5 w-5 text-primary" />
          Prode
        </Link>

        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm" render={<Link href="/leagues" />}>Ligas</Button>
          <Button variant="ghost" size="sm" render={<Link href="/join" />}>Unirse</Button>

          {session && (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className="h-8 w-8 cursor-pointer">
                  <AvatarFallback className="text-xs">
                    {session.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2 py-1.5 text-sm font-medium">@{session.username}</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="p-0">
                  <Link href="/dashboard" className="flex w-full px-2 py-1">Mi dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="p-0">
                  <Link href="/leagues/new" className="flex w-full px-2 py-1">Crear liga</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="p-0">
                  <form action={logout} className="w-full">
                    <button type="submit" className="flex w-full px-2 py-1 text-left text-destructive">
                      Cerrar sesión
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </nav>
      </div>
    </header>
  )
}

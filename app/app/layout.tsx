import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'

import { SignOutButton } from './_components/signout-button'
import { AppSidebar } from './_components/app-sidebar'

export const runtime = 'nodejs'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!session?.user?.email || !userId) {
    redirect('/login')
  }

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SidebarTrigger />
          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <p className="max-w-[40vw] truncate text-xs text-muted-foreground sm:text-sm">
              {session.user.email}
            </p>
            <SignOutButton />
          </div>
        </header>

        <div className="flex flex-1 items-start justify-center px-4 py-8">
          <div className="w-full max-w-6xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

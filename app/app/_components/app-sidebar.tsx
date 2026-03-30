'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar'

export function AppSidebar() {
  const pathname = usePathname()

  const isShorten = pathname === '/app'
  const isLinks =
    pathname === '/app/links' || pathname.startsWith('/app/links/')
  const isDashboard = pathname === '/app/dashboard'

  return (
    <Sidebar variant="sidebar">
      <SidebarHeader className="">
        <div className="grid px-2 py-1 bg-emerald-600 rounded">
          <Link
            href="/app"
            className="text-2xl font-semibold text-white tracking-tight"
          >
            <h1>Pqnino</h1>
          </Link>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={isShorten}
              tooltip="Encurtar"
              className="rounded-none"
              render={
                <Link href="/app" className="py-6">
                  <span>Encurtar</span>
                </Link>
              }
            />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={isLinks}
              tooltip="Links"
              className="rounded-none"
              render={
                <Link href="/app/links" className="py-6">
                  <span className="py-3">Links</span>
                </Link>
              }
            />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={isDashboard}
              tooltip="Dashboard"
              className="rounded-none"
              render={
                <Link href="/app/dashboard" className="py-6">
                  <span>Dashboard</span>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}

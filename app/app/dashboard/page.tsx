import Link from 'next/link'

import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getDashboardMetrics } from '@/lib/dashboard-metrics'
import { getShortLinkUrl } from '@/lib/short-link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { DashboardCharts } from './dashboard-charts'
import { DeleteLinkButton } from '../_components/delete-link-button'
import { CopyShortLinkButton } from '../_components/copy-short-link-button'

export const runtime = 'nodejs'

export default async function AppDashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!userId) {
    return null
  }

  const [links, metrics] = await Promise.all([
    prisma.link.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        shortCode: true,
        originalUrl: true,
        createdAt: true,
        _count: { select: { clicks: true } },
      },
    }),
    getDashboardMetrics({ userId, seriesDays: 14, topLinksTake: 7 }),
  ])

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Métricas agregadas de todos os seus links
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Visão geral</CardTitle>
          <CardDescription>Resumo rápido do seu uso</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card size="sm">
              <CardHeader className="gap-0">
                <CardTitle>Links</CardTitle>
                <CardDescription>Total</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold leading-none">
                  {metrics.linksCount}
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="gap-0">
                <CardTitle>Cliques</CardTitle>
                <CardDescription>Total</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold leading-none">
                  {metrics.totalClicks}
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="gap-0">
                <CardTitle>Cliques</CardTitle>
                <CardDescription>Últimas 24h</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold leading-none">
                  {metrics.clicks24h}
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="gap-0">
                <CardTitle>Cliques</CardTitle>
                <CardDescription>Últimos 7 dias</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold leading-none">
                  {metrics.clicks7d}
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="gap-0">
                <CardTitle>Cliques</CardTitle>
                <CardDescription>Últimos 30 dias</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold leading-none">
                  {metrics.clicks30d}
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gráficos</CardTitle>
          <CardDescription>
            Cliques por dia (14 dias) e links com mais cliques (30 dias)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DashboardCharts
            clicksByDay={metrics.clicksByDay}
            topLinks30d={metrics.topLinks30d}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Links recentes</CardTitle>
          <CardDescription>
            Veja detalhes por link em{' '}
            <Link className="underline" href="/app/links">
              /app/links
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum link ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Link</TableHead>
                    <TableHead className="text-right">Cliques</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {links.map((link) => {
                    const shortUrl = getShortLinkUrl(link.shortCode)

                    return (
                      <TableRow key={link.id}>
                        <TableCell>
                          <div className="grid gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                className="font-mono underline"
                                href={`/app/links/${link.shortCode}`}
                              >
                                {shortUrl}
                              </Link>
                              <CopyShortLinkButton value={shortUrl} />
                            </div>
                            <p className="max-w-[72ch] truncate text-xs text-muted-foreground">
                              {link.originalUrl}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {link._count.clicks}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link
                              className="text-sm underline"
                              href={`/app/links/${link.shortCode}`}
                            >
                              Ver
                            </Link>
                            <DeleteLinkButton id={link.id} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

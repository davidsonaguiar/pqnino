import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getLinkMetrics } from '@/lib/link-metrics'
import { getShortLinkUrl } from '@/lib/short-link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { CopyShortLinkButton } from '../../_components/copy-short-link-button'

export const runtime = 'nodejs'

function fmtDateTime(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function fmtDayLabel(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

function fromIsoDay(isoDay: string): Date {
  const [y, m, d] = isoDay.split('-').map((p) => Number(p))
  if (!y || !m || !d) return new Date(isoDay)
  return new Date(Date.UTC(y, m - 1, d))
}

function labelOrUnknown(value: string | null): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : 'Desconhecido'
}

function safeTopLabel(value: string): string {
  return value.length > 80 ? `${value.slice(0, 77)}...` : value
}

export default async function AppLinkDetailsPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!userId) return null

  const { code } = await params

  const link = await prisma.link.findFirst({
    where: { shortCode: code, userId },
    select: {
      id: true,
      shortCode: true,
      originalUrl: true,
      createdAt: true,
      _count: { select: { clicks: true } },
    },
  })

  if (!link) notFound()

  const metrics = await getLinkMetrics({ linkId: link.id, seriesDays: 14 })
  const seriesDays = metrics.clicksByDay.length

  const shortUrl = getShortLinkUrl(link.shortCode)

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Detalhes</h1>
          <p className="text-sm text-muted-foreground">
            Métricas e informações do seu link
          </p>
        </div>

        <Link
          href="/app/links"
          className="text-sm text-muted-foreground underline"
        >
          Voltar para links
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes do link</CardTitle>
          <CardDescription>Métricas e informações do seu link</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Link encurtado</p>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono wrap-break-word">{shortUrl}</p>
              <CopyShortLinkButton value={shortUrl} />
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Short code</p>
            <p className="font-mono">{link.shortCode}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">URL original</p>
            <p className="wrap-break-word">{link.originalUrl}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Cliques</p>
            <p>{link._count.clicks}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Criado em</p>
            <p>{fmtDateTime(link.createdAt)}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card size="sm">
          <CardHeader className="gap-0">
            <CardTitle>Últimas 24h</CardTitle>
            <CardDescription>Cliques no período</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold leading-none">
              {metrics.clicks24h}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="gap-0">
            <CardTitle>Últimos 7 dias</CardTitle>
            <CardDescription>Cliques no período</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold leading-none">
              {metrics.clicks7d}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader className="gap-0">
            <CardTitle>Últimos 30 dias</CardTitle>
            <CardDescription>Total de cliques (top listas)</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold leading-none">
              {metrics.clicks30d}
            </p>
            <div className="mt-2 grid gap-1">
              <p className="text-xs text-muted-foreground">
                Primeiro clique:{' '}
                {metrics.firstClickAt
                  ? fmtDateTime(new Date(metrics.firstClickAt))
                  : '—'}
              </p>
              <p className="text-xs text-muted-foreground">
                Último clique:{' '}
                {metrics.lastClickAt
                  ? fmtDateTime(new Date(metrics.lastClickAt))
                  : '—'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cliques por dia (últimos {seriesDays} dias)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {metrics.clicksByDay.map((row) => (
            <div key={row.day} className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {fmtDayLabel(fromIsoDay(row.day))}
              </p>
              <p className="font-medium tabular-nums">{row.count}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top países (30 dias)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {metrics.topCountries.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
            ) : (
              metrics.topCountries.map((row) => (
                <div
                  key={row.value ?? 'null'}
                  className="flex items-center justify-between"
                >
                  <p className="text-sm">{labelOrUnknown(row.value)}</p>
                  <p className="font-medium tabular-nums">{row.count}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top idiomas (30 dias)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {metrics.topLanguages.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
            ) : (
              metrics.topLanguages.map((row) => (
                <div
                  key={row.value ?? 'null'}
                  className="flex items-center justify-between"
                >
                  <p className="text-sm">{labelOrUnknown(row.value)}</p>
                  <p className="font-medium tabular-nums">{row.count}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top navegadores (30 dias)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {metrics.topBrowsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
            ) : (
              metrics.topBrowsers.map((row) => (
                <div
                  key={row.value ?? 'null'}
                  className="flex items-center justify-between"
                >
                  <p className="text-sm">{labelOrUnknown(row.value)}</p>
                  <p className="font-medium tabular-nums">{row.count}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top dispositivos (30 dias)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {metrics.topDevices.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
            ) : (
              metrics.topDevices.map((row) => (
                <div
                  key={row.value ?? 'null'}
                  className="flex items-center justify-between"
                >
                  <p className="text-sm">{labelOrUnknown(row.value)}</p>
                  <p className="font-medium tabular-nums">{row.count}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Top referers (30 dias)</CardTitle>
            <CardDescription>
              Mostra o valor do header{' '}
              <span className="font-mono">referer</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {metrics.topReferers.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
            ) : (
              metrics.topReferers.map((row, index) => (
                <div
                  key={`${row.value ?? 'null'}-${index}`}
                  className="flex items-center justify-between gap-4"
                >
                  <p className="text-sm wrap-break-word">
                    {safeTopLabel(labelOrUnknown(row.value))}
                  </p>
                  <p className="font-medium tabular-nums">{row.count}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

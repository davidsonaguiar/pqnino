import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/db'

export type TopMetricItem = {
  value: string | null
  count: number
}

export type ClicksByDayItem = {
  day: string // YYYY-MM-DD
  count: number
}

export type LinkMetrics = {
  clicks24h: number
  clicks7d: number
  clicks30d: number
  firstClickAt: string | null
  lastClickAt: string | null
  clicksByDay: ClicksByDayItem[]
  topCountries: TopMetricItem[]
  topBrowsers: TopMetricItem[]
  topDevices: TopMetricItem[]
  topLanguages: TopMetricItem[]
  topReferers: TopMetricItem[]
}

function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function toCount(value: unknown): number {
  if (typeof value === 'bigint') return Number(value)
  if (typeof value === 'number') return value
  const coerced = Number(value)
  return Number.isFinite(coerced) ? coerced : 0
}

export async function getLinkMetrics(input: {
  linkId: string
  now?: Date
  seriesDays?: number
}): Promise<LinkMetrics> {
  const now = input.now ?? new Date()
  const seriesDays = input.seriesDays ?? 14

  const since24h = new Date(now)
  since24h.setHours(since24h.getHours() - 24)

  const since7d = new Date(now)
  since7d.setDate(since7d.getDate() - 7)

  const since30d = new Date(now)
  since30d.setDate(since30d.getDate() - 30)

  const seriesStart = new Date(now)
  seriesStart.setDate(seriesStart.getDate() - (seriesDays - 1))
  seriesStart.setHours(0, 0, 0, 0)

  const [
    clicks24h,
    clicks7d,
    clicks30d,
    firstClick,
    lastClick,
    clicksByDayRows,
  ] = await Promise.all([
    prisma.click.count({
      where: { linkId: input.linkId, clickedAt: { gte: since24h } },
    }),
    prisma.click.count({
      where: { linkId: input.linkId, clickedAt: { gte: since7d } },
    }),
    prisma.click.count({
      where: { linkId: input.linkId, clickedAt: { gte: since30d } },
    }),
    prisma.click.findFirst({
      where: { linkId: input.linkId },
      select: { clickedAt: true },
      orderBy: { clickedAt: 'asc' },
    }),
    prisma.click.findFirst({
      where: { linkId: input.linkId },
      select: { clickedAt: true },
      orderBy: { clickedAt: 'desc' },
    }),
    prisma.$queryRaw<Array<{ day: string; count: unknown }>>(
      Prisma.sql`
        SELECT substr(clickedAt, 1, 10) AS day, count(*) AS count
        FROM Click
        WHERE linkId = ${input.linkId} AND clickedAt >= ${seriesStart.toISOString()}
        GROUP BY day
        ORDER BY day ASC
      `,
    ),
  ])

  const dayToCount = new Map<string, number>()
  for (const row of clicksByDayRows) {
    const day = typeof row.day === 'string' ? row.day : ''
    if (!day) continue
    dayToCount.set(day, toCount(row.count))
  }

  const clicksByDay: ClicksByDayItem[] = Array.from(
    { length: seriesDays },
    (_, index) => {
      const day = new Date(seriesStart)
      day.setDate(seriesStart.getDate() + index)
      const dayIso = toIsoDay(day)
      return {
        day: dayIso,
        count: dayToCount.get(dayIso) ?? 0,
      }
    },
  )

  const [topCountries, topBrowsers, topDevices, topLanguages, topReferers] =
    await Promise.all([
      prisma.click
        .groupBy({
          by: ['country'],
          where: {
            linkId: input.linkId,
            clickedAt: { gte: since30d },
            country: { not: null },
          },
          _count: { country: true },
          orderBy: { _count: { country: 'desc' } },
          take: 8,
        })
        .then((rows) =>
          rows.map((r) => ({ value: r.country, count: r._count.country })),
        ),
      prisma.click
        .groupBy({
          by: ['browserName'],
          where: {
            linkId: input.linkId,
            clickedAt: { gte: since30d },
            browserName: { not: null },
          },
          _count: { browserName: true },
          orderBy: { _count: { browserName: 'desc' } },
          take: 8,
        })
        .then((rows) =>
          rows.map((r) => ({
            value: r.browserName,
            count: r._count.browserName,
          })),
        ),
      prisma.click
        .groupBy({
          by: ['deviceType'],
          where: {
            linkId: input.linkId,
            clickedAt: { gte: since30d },
            deviceType: { not: null },
          },
          _count: { deviceType: true },
          orderBy: { _count: { deviceType: 'desc' } },
          take: 8,
        })
        .then((rows) =>
          rows.map((r) => ({
            value: r.deviceType,
            count: r._count.deviceType,
          })),
        ),
      prisma.click
        .groupBy({
          by: ['language'],
          where: {
            linkId: input.linkId,
            clickedAt: { gte: since30d },
            language: { not: null },
          },
          _count: { language: true },
          orderBy: { _count: { language: 'desc' } },
          take: 8,
        })
        .then((rows) =>
          rows.map((r) => ({ value: r.language, count: r._count.language })),
        ),
      prisma.click
        .groupBy({
          by: ['referer'],
          where: {
            linkId: input.linkId,
            clickedAt: { gte: since30d },
            referer: { not: null },
          },
          _count: { referer: true },
          orderBy: { _count: { referer: 'desc' } },
          take: 8,
        })
        .then((rows) =>
          rows.map((r) => ({ value: r.referer, count: r._count.referer })),
        ),
    ])

  return {
    clicks24h,
    clicks7d,
    clicks30d,
    firstClickAt: firstClick?.clickedAt.toISOString() ?? null,
    lastClickAt: lastClick?.clickedAt.toISOString() ?? null,
    clicksByDay,
    topCountries,
    topBrowsers,
    topDevices,
    topLanguages,
    topReferers,
  }
}

import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/db'

export type DashboardClicksByDayItem = {
  day: string // YYYY-MM-DD
  clicks: number
}

export type DashboardTopLinkItem = {
  id: string
  shortCode: string
  originalUrl: string
  clicks: number
}

export type DashboardMetrics = {
  linksCount: number
  totalClicks: number
  clicks24h: number
  clicks7d: number
  clicks30d: number
  clicksByDay: DashboardClicksByDayItem[]
  topLinks30d: DashboardTopLinkItem[]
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

export async function getDashboardMetrics(input: {
  userId: string
  now?: Date
  seriesDays?: number
  topLinksTake?: number
}): Promise<DashboardMetrics> {
  const now = input.now ?? new Date()
  const seriesDays = input.seriesDays ?? 14
  const topLinksTake = input.topLinksTake ?? 7

  const since24h = new Date(now)
  since24h.setHours(since24h.getHours() - 24)

  const since7d = new Date(now)
  since7d.setDate(since7d.getDate() - 7)

  const since30d = new Date(now)
  since30d.setDate(since30d.getDate() - 30)

  const seriesStart = new Date(now)
  seriesStart.setDate(seriesStart.getDate() - (seriesDays - 1))
  seriesStart.setHours(0, 0, 0, 0)

  const [linksCount, totalClicksRow, clicks24hRow, clicks7dRow, clicks30dRow] =
    await Promise.all([
      prisma.link.count({ where: { userId: input.userId } }),
      prisma.$queryRaw<Array<{ count: unknown }>>(
        Prisma.sql`
          SELECT count(*) AS count
          FROM Click c
          INNER JOIN Link l ON l.id = c.linkId
          WHERE l.userId = ${input.userId}
        `,
      ),
      prisma.$queryRaw<Array<{ count: unknown }>>(
        Prisma.sql`
          SELECT count(*) AS count
          FROM Click c
          INNER JOIN Link l ON l.id = c.linkId
          WHERE l.userId = ${input.userId}
            AND c.clickedAt >= ${since24h.toISOString()}
        `,
      ),
      prisma.$queryRaw<Array<{ count: unknown }>>(
        Prisma.sql`
          SELECT count(*) AS count
          FROM Click c
          INNER JOIN Link l ON l.id = c.linkId
          WHERE l.userId = ${input.userId}
            AND c.clickedAt >= ${since7d.toISOString()}
        `,
      ),
      prisma.$queryRaw<Array<{ count: unknown }>>(
        Prisma.sql`
          SELECT count(*) AS count
          FROM Click c
          INNER JOIN Link l ON l.id = c.linkId
          WHERE l.userId = ${input.userId}
            AND c.clickedAt >= ${since30d.toISOString()}
        `,
      ),
    ])

  const totalClicks = toCount(totalClicksRow[0]?.count)
  const clicks24h = toCount(clicks24hRow[0]?.count)
  const clicks7d = toCount(clicks7dRow[0]?.count)
  const clicks30d = toCount(clicks30dRow[0]?.count)

  const [clicksByDayRows, topLinksRows] = await Promise.all([
    prisma.$queryRaw<Array<{ day: string; count: unknown }>>(
      Prisma.sql`
        SELECT substr(c.clickedAt, 1, 10) AS day, count(*) AS count
        FROM Click c
        INNER JOIN Link l ON l.id = c.linkId
        WHERE l.userId = ${input.userId}
          AND c.clickedAt >= ${seriesStart.toISOString()}
        GROUP BY day
        ORDER BY day ASC
      `,
    ),
    prisma.$queryRaw<
      Array<{
        id: string
        shortCode: string
        originalUrl: string
        count: unknown
      }>
    >(
      Prisma.sql`
        SELECT l.id AS id,
               l.shortCode AS shortCode,
               l.originalUrl AS originalUrl,
               count(c.id) AS count
        FROM Link l
        LEFT JOIN Click c
          ON c.linkId = l.id
         AND c.clickedAt >= ${since30d.toISOString()}
        WHERE l.userId = ${input.userId}
        GROUP BY l.id
        ORDER BY count DESC, l.createdAt DESC
        LIMIT ${topLinksTake}
      `,
    ),
  ])

  const dayToCount = new Map<string, number>()
  for (const row of clicksByDayRows) {
    const day = typeof row.day === 'string' ? row.day : ''
    if (!day) continue
    dayToCount.set(day, toCount(row.count))
  }

  const clicksByDay: DashboardClicksByDayItem[] = Array.from(
    { length: seriesDays },
    (_, index) => {
      const day = new Date(seriesStart)
      day.setDate(seriesStart.getDate() + index)
      const dayIso = toIsoDay(day)
      return {
        day: dayIso,
        clicks: dayToCount.get(dayIso) ?? 0,
      }
    },
  )

  const topLinks30d: DashboardTopLinkItem[] = topLinksRows.map((row) => ({
    id: row.id,
    shortCode: row.shortCode,
    originalUrl: row.originalUrl,
    clicks: toCount(row.count),
  }))

  return {
    linksCount,
    totalClicks,
    clicks24h,
    clicks7d,
    clicks30d,
    clicksByDay,
    topLinks30d,
  }
}

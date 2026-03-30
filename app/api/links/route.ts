import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { Prisma } from '@prisma/client'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { generateShortCode } from '@/lib/short-code'

export const runtime = 'nodejs'

function normalizeUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return null
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  return url.toString()
}

export async function GET() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!userId) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  }

  const links = await prisma.link.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      originalUrl: true,
      shortCode: true,
      createdAt: true,
      _count: {
        select: {
          clicks: true,
        },
      },
    },
  })

  return NextResponse.json({
    links: links.map((l) => ({
      id: l.id,
      originalUrl: l.originalUrl,
      shortCode: l.shortCode,
      createdAt: l.createdAt,
      clicks: l._count.clicks,
    })),
  })
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!userId) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    originalUrl?: unknown
  } | null

  const originalUrlRaw =
    typeof body?.originalUrl === 'string' ? body.originalUrl : ''
  const originalUrl = normalizeUrl(originalUrlRaw)

  if (!originalUrl) {
    return NextResponse.json({ error: 'URL_INVALID' }, { status: 400 })
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const shortCode = generateShortCode(7)

    try {
      const link = await prisma.link.create({
        data: {
          userId,
          originalUrl,
          shortCode,
        },
        select: {
          id: true,
          originalUrl: true,
          shortCode: true,
          createdAt: true,
          _count: { select: { clicks: true } },
        },
      })

      return NextResponse.json(
        {
          link: {
            id: link.id,
            originalUrl: link.originalUrl,
            shortCode: link.shortCode,
            createdAt: link.createdAt,
            clicks: link._count.clicks,
          },
        },
        { status: 201 },
      )
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
          // Unique constraint violation, retry (most likely shortCode collision).
          continue
        }
      }

      return NextResponse.json({ error: 'UNKNOWN' }, { status: 500 })
    }
  }

  return NextResponse.json({ error: 'UNKNOWN' }, { status: 500 })
}

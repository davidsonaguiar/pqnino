import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  }

  const { id } = await params

  const link = await prisma.link.findFirst({
    where: {
      id,
      userId,
    },
    select: {
      id: true,
      originalUrl: true,
      shortCode: true,
      createdAt: true,
      _count: { select: { clicks: true } },
    },
  })

  if (!link) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  return NextResponse.json({
    link: {
      id: link.id,
      originalUrl: link.originalUrl,
      shortCode: link.shortCode,
      createdAt: link.createdAt,
      clicks: link._count.clicks,
    },
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  }

  const { id } = await params
  const body = (await request.json().catch(() => null)) as {
    originalUrl?: unknown
  } | null

  const originalUrlRaw =
    typeof body?.originalUrl === 'string' ? body.originalUrl : ''
  const originalUrl = normalizeUrl(originalUrlRaw)

  if (!originalUrl) {
    return NextResponse.json({ error: 'URL_INVALID' }, { status: 400 })
  }

  const updated = await prisma.link.updateMany({
    where: { id, userId },
    data: { originalUrl },
  })

  if (updated.count === 0) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  }

  const { id } = await params

  const deleted = await prisma.link.deleteMany({
    where: { id, userId },
  })

  if (deleted.count === 0) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  return new Response(null, { status: 204 })
}

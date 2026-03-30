import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getLinkMetrics } from '@/lib/link-metrics'

export const runtime = 'nodejs'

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
    where: { id, userId },
    select: { id: true },
  })

  if (!link) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  const metrics = await getLinkMetrics({ linkId: link.id })

  return NextResponse.json({ metrics })
}

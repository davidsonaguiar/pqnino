import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

import { prisma } from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown
    password?: unknown
  } | null

  const email =
    typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'EMAIL_INVALID' }, { status: 400 })
  }

  if (password.length < 8) {
    return NextResponse.json({ error: 'PASSWORD_TOO_SHORT' }, { status: 400 })
  }

  const passwordHash = await bcrypt.hash(password, 12)

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
      select: { id: true, email: true },
    })

    return NextResponse.json({ user }, { status: 201 })
  } catch (err) {
    // Prisma unique constraint
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: unknown }).code === 'P2002'
    ) {
      return NextResponse.json({ error: 'EMAIL_IN_USE' }, { status: 409 })
    }

    return NextResponse.json({ error: 'UNKNOWN' }, { status: 500 })
  }
}

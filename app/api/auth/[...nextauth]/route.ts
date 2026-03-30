import NextAuth from 'next-auth'

import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }

// Uses better-sqlite3 via Prisma adapter under the hood.
export const runtime = 'nodejs'

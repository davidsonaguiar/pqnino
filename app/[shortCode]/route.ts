import { NextResponse, type NextRequest, userAgent } from 'next/server'

import { prisma } from '@/lib/db'

export const runtime = 'nodejs'

function firstLanguage(acceptLanguage: string | null): string | null {
  if (!acceptLanguage) return null
  const first = acceptLanguage.split(',')[0]?.trim()
  return first || null
}

function getGeoFromHeaders(headers: Headers): {
  country: string | null
  city: string | null
} {
  // Do NOT store IP in the MVP. Only consume coarse geo headers when provided by the platform.
  const country =
    headers.get('x-vercel-ip-country') ??
    headers.get('cf-ipcountry') ??
    headers.get('x-geo-country') ??
    null

  const city =
    headers.get('x-vercel-ip-city') ?? headers.get('x-geo-city') ?? null

  return {
    country: country?.trim() || null,
    city: city?.trim() || null,
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params

  const link = await prisma.link.findUnique({
    where: { shortCode },
    select: { id: true, originalUrl: true },
  })

  if (!link) {
    return new Response('Not Found', { status: 404 })
  }

  const ua = userAgent(request)

  if (!ua.isBot) {
    const headers = request.headers
    const referer = headers.get('referer')
    const language = firstLanguage(headers.get('accept-language'))
    const userAgentRaw = headers.get('user-agent')

    const { country, city } = getGeoFromHeaders(headers)

    await prisma.click.create({
      data: {
        linkId: link.id,
        referer: referer?.slice(0, 2048) ?? null,
        language: language?.slice(0, 64) ?? null,
        userAgentRaw: userAgentRaw?.slice(0, 1024) ?? null,
        deviceType: ua.device.type ?? null,
        browserName: ua.browser.name ?? null,
        browserVer: ua.browser.version ?? null,
        country,
        city,
      },
    })
  }

  return NextResponse.redirect(link.originalUrl, 302)
}

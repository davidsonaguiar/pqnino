function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim()
  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed
}

export function getShortLinkUrl(shortCode: string): string {
  const base =
    process.env.NEXT_PUBLIC_SHORT_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    'https://pqnino'

  return `${normalizeBaseUrl(base)}/${shortCode}`
}

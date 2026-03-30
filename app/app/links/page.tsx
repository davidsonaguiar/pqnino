import Link from 'next/link'

import { getServerSession } from 'next-auth/next'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getShortLinkUrl } from '@/lib/short-link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { DeleteLinkButton } from '../_components/delete-link-button'
import { CopyShortLinkButton } from '../_components/copy-short-link-button'

export const runtime = 'nodejs'

export default async function AppLinksPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id

  if (!userId) return null

  const links = await prisma.link.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      shortCode: true,
      originalUrl: true,
      createdAt: true,
      _count: { select: { clicks: true } },
    },
  })

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Links</h1>
        <p className="text-sm text-muted-foreground">
          Visualize todos os links encurtados.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Todos os links</CardTitle>
          <CardDescription>
            Abra um link para ver métricas detalhadas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum link ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Link</TableHead>
                    <TableHead className="text-right">Cliques</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {links.map((link) => {
                    const shortUrl = getShortLinkUrl(link.shortCode)

                    return (
                      <TableRow key={link.id}>
                        <TableCell>
                          <div className="grid gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                className="font-mono underline"
                                href={`/app/links/${link.shortCode}`}
                              >
                                {shortUrl}
                              </Link>
                              <CopyShortLinkButton value={shortUrl} />
                            </div>
                            <p className="max-w-[72ch] truncate text-xs text-muted-foreground">
                              {link.originalUrl}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {link._count.clicks}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link
                              className="text-sm underline"
                              href={`/app/links/${link.shortCode}`}
                            >
                              Ver
                            </Link>
                            <DeleteLinkButton id={link.id} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

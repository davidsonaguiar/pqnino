'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function CreateLinkForm() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const [originalUrl, setOriginalUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)

        startTransition(async () => {
          const res = await fetch('/api/links', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ originalUrl }),
          })

          if (!res.ok) {
            const data = (await res.json().catch(() => null)) as {
              error?: string
            } | null

            if (data?.error === 'URL_INVALID') {
              setError('Informe uma URL válida (http/https). ')
              return
            }

            if (res.status === 401) {
              setError('Você precisa estar logado.')
              return
            }

            setError('Não foi possível criar o link.')
            return
          }

          setOriginalUrl('')
          router.refresh()
        })
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="originalUrl">URL original</Label>
        <Input
          id="originalUrl"
          placeholder="https://exemplo.com"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          required
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? 'Criando...' : 'Encurtar'}
      </Button>
    </form>
  )
}

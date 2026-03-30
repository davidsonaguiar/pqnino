'use client'

import { useState, useTransition } from 'react'
import { IconCheck, IconCopy } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'

export function CopyShortLinkButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const [pending, startTransition] = useTransition()

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      aria-label={copied ? 'Copiado' : 'Copiar link'}
      onClick={() => {
        startTransition(async () => {
          try {
            await navigator.clipboard.writeText(value)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1200)
          } catch {
            // ignore; user can still select/copy manually
          }
        })
      }}
    >
      {copied ? (
        <>
          <IconCheck className="size-4" />
          Copiado
        </>
      ) : (
        <>
          <IconCopy className="size-4" />
          Copiar
        </>
      )}
    </Button>
  )
}

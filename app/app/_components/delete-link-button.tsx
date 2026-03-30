'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { Button } from '@/components/ui/button'

export function DeleteLinkButton({ id }: { id: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await fetch(`/api/links/${id}`, {
            method: 'DELETE',
          })
          router.refresh()
        })
      }}
    >
      {pending ? 'Excluindo...' : 'Excluir'}
    </Button>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type RegisterError =
  | 'EMAIL_INVALID'
  | 'PASSWORD_TOO_SHORT'
  | 'EMAIL_IN_USE'
  | 'UNKNOWN'

export default function RegisterPage() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Criar conta</CardTitle>
          <CardDescription>
            Cadastre-se para começar a encurtar e acompanhar métricas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setError(null)

              startTransition(async () => {
                const res = await fetch('/api/auth/register', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email, password }),
                })

                if (!res.ok) {
                  const data = (await res.json().catch(() => null)) as {
                    error?: RegisterError
                  } | null

                  switch (data?.error) {
                    case 'EMAIL_IN_USE':
                      setError('Este email já está em uso.')
                      return
                    case 'PASSWORD_TOO_SHORT':
                      setError('A senha deve ter pelo menos 8 caracteres.')
                      return
                    case 'EMAIL_INVALID':
                      setError('Informe um email válido.')
                      return
                    default:
                      setError('Não foi possível criar sua conta.')
                      return
                  }
                }

                // Auto-login after successful registration
                const result = await signIn('credentials', {
                  email,
                  password,
                  redirect: false,
                })

                if (!result || result.error) {
                  router.push('/login')
                  return
                }

                router.push('/app')
              })
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={pending}>
              {pending ? 'Criando...' : 'Criar conta'}
            </Button>

            <p className="text-sm text-muted-foreground">
              Já tem conta?{' '}
              <Link href="/login" className="underline">
                Entrar
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

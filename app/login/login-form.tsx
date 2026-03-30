'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useMemo, useState, useTransition } from 'react'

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

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const oauthError = useMemo(() => searchParams.get('error'), [searchParams])

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Entrar</CardTitle>
          <CardDescription>
            Acesse sua conta para gerenciar seus links.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setError(null)

              startTransition(async () => {
                const result = await signIn('credentials', {
                  email,
                  password,
                  redirect: false,
                })

                if (!result || result.error) {
                  setError('Email ou senha inválidos.')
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {(error || oauthError) && (
              <p className="text-sm text-destructive">
                {error ?? 'Não foi possível autenticar.'}
              </p>
            )}

            <Button type="submit" disabled={pending}>
              {pending ? 'Entrando...' : 'Entrar'}
            </Button>

            <p className="text-sm text-muted-foreground">
              Não tem conta?{' '}
              <Link href="/register" className="underline">
                Criar agora
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

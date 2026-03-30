import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button-variants'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function Home() {
  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10 md:py-14">
      <div className="w-full max-w-6xl grid gap-10">
        <header className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-semibold tracking-tight">
            Pqnino
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className={buttonVariants({ variant: 'ghost' })}
            >
              Entrar
            </Link>
            <Link href="/register" className={buttonVariants()}>
              Criar conta
            </Link>
          </nav>
        </header>

        <main className="grid gap-10">
          <section>
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl md:text-4xl">
                  Encurte links e acompanhe métricas de acesso
                </CardTitle>
                <CardDescription className="text-base">
                  O pqnino é um encurtador de URL com dashboard de métricas por
                  link — para você entender o que performa melhor e onde seu
                  tráfego está acontecendo.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/register"
                    className={buttonVariants({ size: 'lg' })}
                  >
                    Começar agora
                  </Link>
                  <Link
                    href="/login"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'lg',
                    })}
                  >
                    Já tenho conta
                  </Link>
                  <Link
                    href="/app/dashboard"
                    className={buttonVariants({ variant: 'ghost', size: 'lg' })}
                  >
                    Ir para o dashboard
                  </Link>
                </div>

                <p className="text-xs text-muted-foreground">
                  Privacidade: o MVP não armazena IP. Localização pode ser
                  inferida apenas via headers do provedor, quando disponíveis.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Crie links curtos</CardTitle>
                <CardDescription>
                  Gere códigos únicos e gerencie seus links em um só lugar.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Cada link tem uma página de detalhes com cliques e séries por
                  período.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Métricas detalhadas</CardTitle>
                <CardDescription>
                  Acompanhe totais, tendências e agrupamentos úteis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Referer (quando existe), user-agent, idioma do navegador e
                  dados de localização via headers.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dashboard com gráficos</CardTitle>
                <CardDescription>
                  Visão geral agregada e links com melhor performance.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Perfeito para comparar links e enxergar picos de tráfego.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Como funciona</CardTitle>
                <CardDescription>
                  Um fluxo simples para começar em minutos.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal pl-4 text-sm text-muted-foreground grid gap-1">
                  <li>Crie sua conta</li>
                  <li>Gere um link curto</li>
                  <li>Compartilhe o link</li>
                  <li>Acompanhe métricas e gráficos</li>
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pronto para ver seus dados?</CardTitle>
                <CardDescription>
                  Faça login e acesse seu dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Link href="/login" className={buttonVariants({})}>
                  Entrar
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Criar conta
                </Link>
              </CardContent>
            </Card>
          </section>
        </main>

        <footer className="text-xs text-muted-foreground">
          <p>
            pqnino — encurtador de URL com métricas.{' '}
            <Link className="underline" href="/app/dashboard">
              Dashboard
            </Link>
          </p>
        </footer>
      </div>
    </div>
  )
}

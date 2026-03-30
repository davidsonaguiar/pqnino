# Subplanos (fases) — pqnino

Fonte de verdade do roadmap em fases.

## Subplano 0 — Alinhamento técnico (bloqueia o resto)

- Confirmar no Next custom: Route Handlers, NextRequest/NextResponse, cookies/headers, redirect, userAgent.
- Fechar 3 decisões: estratégia de sessão (Auth.js puro vs access/refresh explícito), home `/` (landing vs redirect), geo/ip (headers do provedor vs futuro).
- Pronto quando: decisões registradas + APIs confirmadas.

## Subplano 1 — Base UI + shadcn (pode andar em paralelo ao DB)

- Inicializar shadcn defaults (gera `components.json`).
- Garantir tokens semânticos no tema (nada de cor crua em `className`).
- Criar “casca” das rotas: grupos (auth) e (dashboard) com layouts.
- Pronto quando: `components.json` existe + 1 componente shadcn renderiza.

## Subplano 2 — Prisma + SQLite + modelos (pode andar em paralelo à UI)

- Instalar Prisma, criar schema e migrations.
- Modelos MVP: User, Link, Click (com campos para métricas básicas).
- Criar `lib/db` (PrismaClient singleton).
- Pronto quando: migração aplicada + query simples funcionando.

## Subplano 3 — Auth (depende do Subplano 2; usa UI do 1)

- Auth.js/NextAuth com Credentials (registro + login + sessão).
- Proteção do dashboard server-side.
- Forgot/reset password via token com expiração.
- Pronto quando: registrar/logar/logout/reset completo e acessa `/dashboard`.

## Subplano 4 — CRUD de links (depende do Subplano 3)

- Dashboard: criar link + listar links do usuário.
- Server Actions (preferido) ou app/api para POST/GET.
- Validação/normalização de URL (somente http/https).
- Pronto quando: cria e lista links persistidos.

## Subplano 5 — Redirect + tracking (depende do Subplano 2)

- Rota dinâmica `app/[shortCode]/route.ts`: resolve, grava Click, redireciona.
- Métricas via headers + userAgent (sem ip/geo nativos).
- Pronto quando: `/{shortCode}` redireciona e grava clique.

## Subplano 6 — Métricas + stats por link (depende do 4 e 5)

- Agregações: total, série temporal, top referrers, idiomas, device/browser, país quando houver.
- Endpoint/função server-side de métricas + UI com shadcn + gráficos.
- Pronto quando: página de stats mostra dados consistentes.

## Subplano 7 — Importação em massa (opcional pós-MVP; depende do 4)

- Entrada por lista/CSV com validação, limites e relatório de erros.
- Pronto quando: importa N links e retorna resumo por linha.

## Subplano 8 — Hardening (após MVP)

- Rate limit, validação forte de URL, minimização de dados (LGPD), logs/erros.
- Pronto quando: resistente a abuso básico.

## Subplano 9 — Deploy + migração opcional p/ Postgres

- Deploy documentado (Vercel) + env vars.
- Plano de migração SQLite→Postgres via Prisma.
- Pronto quando: deploy reproduzível.

---

## Status (observado no código atual)

- Subplano 1: feito (shadcn + componentes básicos)
- Subplano 2: feito (Prisma + SQLite + modelos)
- Subplano 3: feito (Auth credentials + proteção do dashboard)
- Subplano 4: feito (CRUD de links no dashboard)
- Subplano 5: feito (redirect + tracking de clique)
- Subplano 6: feito (métricas por link + dashboard agregado com charts)

Próximo candidato: Subplano 7 (importação em massa)

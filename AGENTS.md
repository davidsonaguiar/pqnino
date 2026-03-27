<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## <!-- END:nextjs-agent-rules -->

## Contexto do Projeto

Aplicação: **pqnino** — encurtador de URL fullstack em Next.js.

Stack principal:

- Next.js (App Router, versão custom — seguir docs em `node_modules/next/dist/docs/`)
- TypeScript
- Prisma ORM
- SQLite (ambiente inicial de desenvolvimento; planejado para evoluir para banco mais robusto depois)

Objetivo:

- Fornecer um encurtador de URLs com foco em métricas detalhadas de acesso.

---

## Funcionalidades Principais

Autenticação e conta do usuário:

- Cadastro de cliente (registro com email/senha).
- Login com email/senha.
- Recuperação de senha (fluxo de “esqueci minha senha”).
- Reset de senha via token seguro.
- Access Token e Refresh Token

Gestão de links encurtados:

- Criar/encurtar um link (gerar código curto único).
- Listar links encurtados do usuário autenticado.
- Acessar detalhes de cada link.

Dashboard de métricas por link:

- Número total de acessos (cliques).
- Origem do tráfego (ex: referer quando disponível).
- Agente do usuário (user-agent / tipo de dispositivo/navegador).
- Localização aproximada do acesso (geoip / país / região, quando disponível).
- Idioma do navegador do visitante.
- Espaço para futuras métricas adicionais dos acessantes.

---

## Diretrizes para a IA

- Sempre considerar que este é um **Next.js modificado**, consultando `node_modules/next/dist/docs/` antes de usar APIs do framework.
- Propor soluções fullstack (frontend + backend no Next.js) usando Prisma + SQLite quando envolver dados persistentes.
- Manter o código e exemplos em **TypeScript**.
- Responder em **português (pt-BR)**, salvo quando o usuário pedir explicitamente inglês.

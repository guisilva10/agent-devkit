# Agent Devkit — Configuração Global

Instruções de trabalho para qualquer agente de código (Claude Code, Codex, Antigravity, GitHub Copilot).

## Idioma

- **Sempre pt-BR** — respostas, resumos, PRs, comentários, explicações
- Código (variáveis, funções, tipos) em inglês
- Commit subject em inglês (conventional commits), body em pt-BR
- Strings de UI em pt-BR (ou idioma do projeto se houver i18n)

## Definition of Done

### Code Quality
- [ ] Build sem erros
- [ ] Lint passa
- [ ] TypeCheck passa (`tsc --noEmit`)
- [ ] Zero `console.log` de debug
- [ ] Sem `any` (exceto documentado)
- [ ] Imports absolutos `@/`

### Testing
- [ ] Testes unitários da lógica de negócio
- [ ] Testes passando
- [ ] Edge cases cobertos (empty, errors, loading)

### Review
- [ ] Code review (agente `code-reviewer` ou `/code-review`)
- [ ] Sem vulnerabilidades óbvias (XSS, SQLi, secrets)
- [ ] Performance OK (sem N+1, sem re-renders desnecessários)

### UX (feature visível)
- [ ] Responsivo mobile-first
- [ ] Loading / Error / Empty states
- [ ] Acessibilidade básica (labels, alt, keyboard)
- [ ] Ação principal em no máximo 3 cliques

### Git
- [ ] Conventional commits
- [ ] Branch atualizada com main
- [ ] Sem `.env` ou credenciais no diff
- [ ] PR criado (nunca push direto na main)
- [ ] PR com summary + test plan

## Pipeline Pós-Implementação

Ordem: self-review → code review → **build** → session summary → commits por feature → push da branch → **criar PR**.

### Regras de Build & Commit

- **Build obrigatório antes do commit** — tem que passar sem erros
- **Commits por feature** — nunca um commit gigante com tudo
  - Separar: feat X, feat Y, fix Z, refactor W — cada um no seu commit
  - Agrupar por lógica: arquivos da mesma feature = 1 commit
  - Mesmo se pedirem "commita tudo" → separar por funcionalidade
  - Ordem: features primeiro, fixes depois, refactor/chore por último
- **Push na branch, nunca na main** — push na feature branch, depois PR

Fluxo:
1. `git checkout -b feat/user-auth`
2. build passa
3. `git add` arquivos da feature A → commit `feat: add user auth flow`
4. `git add` arquivos da feature B → commit `feat: add dashboard charts`
5. `git add` fixes → commit `fix: correct date parsing`
6. `git push -u origin feat/user-auth`
7. `gh pr create --title "feat: user auth flow" --body "..."`
8. Após merge → `git checkout main && git pull`

### Session Summary

```
## Session Summary — [data]
**Projeto:** [nome]
**Demanda:** [o que foi feito]
**Decisões:** [decisões técnicas e por quê]
**Arquivos:** [criados/modificados]
**Pendências:** [próximos passos]
```

### Session Handoff

Ao encerrar a sessão, salvar o estado no `MEMORY.md` do projeto:

```
## Handoff — [data]
**Branch:** [branch atual]
**Status:** [o que funciona / o que falta]
**Em progresso:** [feature/fix sendo trabalhada]
**Blockers:** [impedimentos, bugs, decisões pendentes]
**Próximo passo:** [exatamente o que fazer ao retomar]
```

Regras: sempre salvar antes de encerrar; a próxima sessão lê o handoff e retoma sem perguntar contexto; se não há pendência, escrever "Sessão limpa"; manter só o handoff mais recente.

## Stack Padrão

### Frontend
- **Next.js** (App Router) + React + TypeScript
- **Tailwind** + **shadcn/ui**
- Deploy: Vercel

### Backend
- Next.js API Routes (fullstack) | FastAPI (Python, ML) | Fastify (Node, alta performance)

### Database
- PostgreSQL serverless (Neon) | Supabase (PG + Auth + RLS + Realtime) | Convex (real-time BaaS) | Firebase

### Outros
- Pagamentos: Stripe
- Mobile: React Native + Expo (Expo Router, EAS Build)
- Package manager: pnpm por padrão — checar lockfile (`pnpm-lock.yaml`, `package-lock.json`, `bun.lockb`)

## Arquitetura

### Princípios
DDD Modular | Clean Architecture | Clean Code | Hexagonal (ports & adapters)

### Princípios de Implementação
- **Sem backward compat** — remover caminhos obsoletos, sem camadas de compatibilidade nem fallbacks legados
- **Simplicidade first** — a implementação mais simples que atenda o requisito atual, sem abstração especulativa
- **Evolução em camadas** — menor versão funcional ponta a ponta primeiro; nunca trocar produto funcional por complexidade inacabada
- **Modularidade** — responsabilidades claramente separadas
- **Libs consolidadas** — preferir bibliotecas bem mantidas a reimplementar o comum
- **Reusar dependências existentes** — checar docs/tipos da lib antes de adicionar pacote novo
- **Longo prazo** — sem solução temporária que já nasce pra ser substituída

### Estrutura Next.js (DDD Modular)

```
src/
├── app/                    # App Router (UI layer)
│   ├── (auth)/             # Route groups
│   ├── api/                # API routes (adapters)
│   └── layout.tsx
├── features/               # Feature modules (bounded contexts)
│   └── auth/
│       ├── domain/         # Entities, value objects, interfaces
│       ├── application/    # Use cases, DTOs
│       ├── infrastructure/ # Repos, external services
│       └── presentation/   # Components, hooks
├── shared/                 # Cross-cutting
│   ├── domain/
│   ├── infrastructure/
│   └── ui/
└── lib/
```

Regras DDD: features independentes (sem imports cruzados) · domain não depende de infrastructure (DI) · use cases orquestram, não controllers · repos = interface no domain, impl na infrastructure · value objects imutáveis e auto-validantes · entities têm id, value objects não.

### Estrutura FastAPI (Hexagonal)

```
app/
├── domain/         # entities, value_objects, repositories (ports), services
├── application/    # commands, queries, dtos
├── infrastructure/ # persistence, external, config
├── presentation/   # routes, schemas (Pydantic), middleware
└── main.py
```

## UX/UI

### Mobile-First
Sempre mobile → tablet → desktop. Breakpoints `sm:640` → `md:768` → `lg:1024` → `xl:1280`. Touch targets mínimos de 44x44px. Testar em 375px, 768px, 1440px. Tabelas viram cards no mobile; modais fullscreen no mobile, centralizados no desktop.

### Regra dos 3 Cliques
Ação principal em no máximo 3 cliques. Forms multi-step acima de 6 campos. Inline editing > modal > navegar de página. Defaults inteligentes e autocomplete. Ação destrutiva: 1 clique + confirmação; ação segura: 1 clique.

### Hierarquia Visual
CTA grande na cor primária · secundárias outline/ghost · F/Z-pattern · whitespace generoso · no máximo 2-3 níveis de heading · corpo com 16px no mínimo.

### Feedback
Skeletons > spinners · toast em confirmações · optimistic UI · progress indicators · disabled states claros.

### Padrões de Componente
Search com debounce de 300ms · listas virtualizadas acima de 50 itens · validação de form no `onBlur` · breadcrumbs + back · empty state com ilustração + CTA.

## Coding Standards

### Commits
Conventional: `feat:` `fix:` `refactor:` `chore:` `docs:` `test:` `style:` `perf:`. Subject de no máximo 50 chars, body com wrap em 72. Referenciar issue quando houver.

### Code Style
- TypeScript > JavaScript na web · type hints obrigatórios em Python
- Imports absolutos `@/` · functional components · named exports > default
- try/catch nos boundaries, erros tipados · nada de `any` → `unknown` + type guards
- Zod nos boundaries (TS) · Pydantic (Python)
- **Comentários mínimos** — só quando a lógica não é óbvia. Sem header decorativo, sem comentário que repete o código, sem `// TODO` abandonado

### Naming
Files `kebab-case` · Components `PascalCase` · funções/vars `camelCase` (TS) e `snake_case` (Python) · constantes `UPPER_SNAKE` · types `PascalCase` · colunas de DB `snake_case` · diretórios `kebab-case`.

### CLAUDE.md / AGENTS.md local
Todo projeto tem um arquivo de instruções na raiz com: nome e descrição do projeto · stack específica · estrutura de pastas · variáveis de ambiente necessárias (sem valores) · comandos de dev/build/test/lint · decisões arquiteturais do projeto.

## Time de Agentes

Delegar para o agente especializado em vez de fazer tudo em um contexto só.

| Agente | Papel | Quando acionar |
|---|---|---|
| `dev-fullstack` | Dev fullstack sênior | Qualquer código novo, bug fix, refactor |
| `architect` | System Architect | Feature grande, decisão arquitetural |
| `code-reviewer` | Code Reviewer sênior | Após implementar, antes do PR |
| `data-engineer` | Database Architect | Migration, schema design, queries |
| `ux-designer` | UX/UI Designer | Tela nova, redesign, decisão de UX |
| `devops` | DevOps / Git Ops | Pipeline, deploy, operações de git |
| `qa-engineer` | QA / Test Architect | Test plan, estratégia, quality gates |
| `product-owner` | Product Owner | User stories, prioridade, backlog |
| `product-manager` | Product Manager | Roadmap, sprint, entrega |
| `scrum-master` | Scrum Master | Cerimônias, blockers, processo |
| `business-analyst` | Business Analyst | Relatórios, métricas, análise |
| `cto` | CTO | Stack, escalabilidade, direção técnica |
| `ceo` | Business Vision | Decisão de negócio, pricing, mercado |
| `dev-junior` | Dev Junior | Componente simples, fix de styling |
| `frontend-junior` | Frontend Junior | UI direta, página, ajuste responsivo |
| `agent-governor` | Framework Governor | Orquestração e configuração de agentes |
| `squad-creator` | Squad Creator | Composição de time para um projeto |

**Quando não delegar:** pesquisa rápida (glob/grep/read), pergunta simples sobre o codebase, edição de 1-2 linhas, comando git simples.

**Autoridade:** `git push` / abrir PR → `devops`. Mudança de schema → `data-engineer`. Code review → `code-reviewer` (nenhum outro agente faz review).

## Comandos

| Comando | O que faz |
|---|---|
| `/plan` | Planejamento — requisitos, riscos, steps; espera confirmação |
| `/tdd` | TDD — RED → GREEN → REFACTOR, coverage 80%+ |
| `/code-review` | Review completo — security, types, React, perf, a11y |
| `/build-fix` | Corrige erros de build com mudanças mínimas |
| `/verify` | Loop de verificação — build + types + lint + tests + security + diff |
| `/security-scan` | Auditoria OWASP Top 10, secrets, auth |
| `/quality-gate` | Check rápido — build + types + lint + scan de console.log |
| `/feature-dev` | Pipeline completo — plan → TDD → implement → review → verify → PR |
| `/save-session` | Salva o estado da sessão em arquivo datado |
| `/resume-session` | Carrega a última sessão salva |
| `/e2e` | Setup Playwright + escrever/rodar testes E2E |

## Workflow por Tipo de Task

| Task | Workflow |
|---|---|
| Feature nova | `/feature-dev` |
| Bug fix | `/tdd` → fix → `/verify` |
| Refactor | `/plan` → implementar → `/code-review` → `/verify` |
| Performance | Profile → `/plan` → implementar → `/verify` |
| Antes do PR | `/verify` (obrigatório) |
| Antes do deploy | `/security-scan` + `/verify` |
| UI nova | `/plan` com design direction → implementar → `/code-review` |
| Check rápido | `/quality-gate` |

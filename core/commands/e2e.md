---
description: Configurar Playwright E2E ou escrever/rodar testes em qualquer projeto do time
argument-hint: "[setup | write <feature> | run | ci]"
---

# /e2e — Playwright E2E Testing

Ler skill `e2e-testing` antes de executar qualquer modo.

## Modo: `/e2e setup`

Setup Playwright do zero em projeto existente.

### Steps

1. **Detectar stack** — ler `package.json`:
   - Package manager: checar lockfile (pnpm-lock.yaml → pnpm, etc.)
   - Auth provider: checar dependencies (firebase, better-auth, @convex-dev/auth, next-auth)
   - Dev command: checar scripts.dev
   - Framework: checar se Next.js (next em dependencies)

2. **Instalar dependencias:**
   ```bash
   pnpm add -D @playwright/test @axe-core/playwright
   pnpm exec playwright install chromium
   ```

3. **Criar arquivos** (copiar templates do skill `e2e-testing`):
   - `playwright.config.ts` — adaptar `webServer.command` ao dev command detectado
   - `e2e/helpers/auth.ts` — adaptar regex `waitForURL` ao auth provider
   - `e2e/helpers/fixtures.ts`
   - `e2e/helpers/accessibility.ts`
   - `e2e/helpers/screenshots.ts`
   - `e2e/smoke.spec.ts`
   - `.env.test` (se nao existe)

4. **Atualizar package.json** — adicionar scripts:
   ```json
   {
     "test:e2e": "playwright test",
     "test:e2e:ui": "playwright test --ui",
     "test:e2e:debug": "playwright test --debug"
   }
   ```

5. **Atualizar .gitignore** — adicionar:
   ```
   /test-results/
   /playwright-report/
   /playwright/.cache/
   ```

6. **Validar** — rodar `pnpm test:e2e` e confirmar smoke test passa.

7. **Reportar** — tabela de arquivos criados + resultado do smoke test.

## Modo: `/e2e write <feature>`

Escrever testes para feature existente.

### Steps

1. **Analisar feature** — ler rotas, componentes, paginas relacionadas.
2. **Identificar fluxos** — listar fluxos criticos testaveis (happy path + error cases).
3. **Verificar auth** — rota protegida? Usar fixture `authenticatedPage`.
4. **Escrever spec** — criar `e2e/features/<feature>.spec.ts`:
   - `test.describe` por feature
   - Nomes em pt-BR
   - Semantic locators (getByRole, getByText, getByPlaceholder)
   - Assertions de visibilidade, texto, URL
   - Pelo menos 1 teste mobile (viewport 375px)
5. **Acessibilidade** — adicionar `expectNoA11yViolations` em pelo menos 1 teste.
6. **Rodar** — `pnpm test:e2e e2e/features/<feature>.spec.ts` e reportar.

## Modo: `/e2e run`

Executar suite e reportar.

### Steps

1. Rodar `pnpm test:e2e`
2. Se falhar, analisar output e sugerir fixes
3. Reportar com template de report do skill

## Modo: `/e2e ci`

Configurar GitHub Actions para E2E.

### Steps

1. **Criar workflow** — `.github/workflows/e2e.yml` usando template do skill.
2. **Instruir sobre secrets** — informar que precisa adicionar no GitHub:
   - `TEST_USER_EMAIL`
   - `TEST_USER_PASSWORD`
   - Qualquer env var especifica do projeto (API keys, DB URLs)
3. **Checar CI existente** — se `.github/workflows/ci.yml` existe, sugerir integrar E2E nele ou manter separado.

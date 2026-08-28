---
name: e2e-testing
description: Playwright E2E testing completo para projetos do time — setup, fixtures, auth helpers, POM, CI/CD, screenshots, acessibilidade. Adaptado para Next.js 16 + pnpm + Firebase/Better Auth/Convex.
metadata:
  origin: devkit
---

# E2E Testing — Playwright (Devkit)

## Quando Ativar

- Setup inicial de E2E em projeto sem Playwright
- Escrevendo testes para feature nova ou existente
- Configurando CI/CD com E2E
- Debugando testes flaky
- Screenshots automatizados para documentacao
- Comando `/e2e` invocado

## Estrutura de Diretorio Padrao

```
e2e/
  auth/
    login.spec.ts
    register.spec.ts
  features/
    dashboard.spec.ts
    <feature>.spec.ts
  screenshots/
    capture.spec.ts
  helpers/
    auth.ts            # login(), ensureLoggedIn()
    fixtures.ts        # authenticatedPage, etc.
    screenshots.ts     # capturePageScreenshots(), setTheme()
    accessibility.ts   # runAxeAudit(), expectNoA11yViolations()
  pages/               # Page Object Model (opcional, usar quando >5 specs)
    login.page.ts
    dashboard.page.ts
playwright.config.ts
.env.test
```

**Diretorio `e2e/` na raiz** — nao `tests/e2e/`. Padrao do time.

## Template: playwright.config.ts

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
```

Notas:
- Apenas Chromium (dev rapido). Adicionar Firefox/mobile no CI se necessario.
- `pnpm dev` auto-inicia o servidor.
- Trace e video so em failure/retry (nao gerar sempre).

## Template: e2e/helpers/auth.ts

```typescript
import { Page } from '@playwright/test'

export async function login(page: Page, email?: string, password?: string) {
  const testEmail = email || process.env.TEST_USER_EMAIL || 'test@example.com'
  const testPassword = password || process.env.TEST_USER_PASSWORD || 'Test@123456'

  await page.goto('/login')
  await page.getByPlaceholder(/email/i).fill(testEmail)
  await page.getByPlaceholder(/senha|password/i).fill(testPassword)
  await page.getByRole('button', { name: /entrar|login|sign in/i }).click()

  // Aguardar redirect pos-login (flexivel — adaptar regex ao projeto)
  await page.waitForURL(url => !url.pathname.includes('/login'), { timeout: 15_000 })
}

export async function ensureLoggedIn(page: Page) {
  const url = page.url()
  if (url.includes('/login') || url === 'about:blank') {
    await login(page)
  }
}
```

Adaptar regex do `waitForURL` por projeto:
- mayfair: `/\/admin/`

## Template: e2e/helpers/fixtures.ts

```typescript
import { test as base, Page } from '@playwright/test'
import { login } from './auth'

type Fixtures = {
  authenticatedPage: Page
}

export const test = base.extend<Fixtures>({
  authenticatedPage: async ({ page }, use) => {
    await login(page)
    await use(page)
  },
})

export { expect } from '@playwright/test'
```

Uso nos testes:
```typescript
import { test, expect } from '../helpers/fixtures'

test('deve carregar dashboard', async ({ authenticatedPage: page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible()
})
```

## Template: e2e/helpers/accessibility.ts

```typescript
import { Page, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

export async function runAxeAudit(page: Page, disabledRules?: string[]) {
  const results = await new AxeBuilder({ page })
    .disableRules(disabledRules ?? [])
    .analyze()
  return results
}

export async function expectNoA11yViolations(page: Page, disabledRules?: string[]) {
  const results = await runAxeAudit(page, disabledRules)
  expect(results.violations, `A11y violations found:\n${JSON.stringify(results.violations, null, 2)}`).toEqual([])
}
```

Uso:
```typescript
test('pagina login deve ser acessivel', async ({ page }) => {
  await page.goto('/login')
  await expectNoA11yViolations(page)
})
```

## Template: e2e/helpers/screenshots.ts

```typescript
import { Page } from '@playwright/test'

export const VIEWPORTS = {
  mobile: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
} as const

export async function setTheme(page: Page, theme: 'dark' | 'light') {
  await page.evaluate((t) => {
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(t)
    localStorage.setItem('theme', t)
  }, theme)
  await page.waitForTimeout(300) // aguardar CSS transition
}

export async function capturePageScreenshots(
  page: Page,
  pageName: string,
  outDir = 'e2e/screenshots',
  viewports: Array<keyof typeof VIEWPORTS> = ['desktop'],
) {
  for (const vp of viewports) {
    await page.setViewportSize(VIEWPORTS[vp])
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: `${outDir}/${pageName}-${vp}.png`,
      fullPage: vp === 'desktop',
    })
  }
}
```

## Template: e2e/smoke.spec.ts

Teste minimo pra validar setup:

```typescript
import { test, expect } from '@playwright/test'

test.describe('Smoke Test', () => {
  test('deve carregar pagina inicial', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/.+/)
    await expect(page.locator('body')).toBeVisible()
  })
})
```

## Template: .env.test

```env
PLAYWRIGHT_BASE_URL=http://localhost:3000
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=Test@123456
```

## Template: GitHub Actions (e2e.yml)

```yaml
name: E2E Tests
on:
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm test:e2e
        env:
          CI: true
          PLAYWRIGHT_BASE_URL: http://localhost:3000
          TEST_USER_EMAIL: ${{ secrets.TEST_USER_EMAIL }}
          TEST_USER_PASSWORD: ${{ secrets.TEST_USER_PASSWORD }}
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: test-results
          path: test-results/
          retention-days: 7
```

## Scripts package.json

Adicionar ao `package.json`:

```json
{
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui",
  "test:e2e:debug": "playwright test --debug"
}
```

## Gitignore

Adicionar:
```
/test-results/
/playwright-report/
/playwright/.cache/
```

## Dependencias

```bash
pnpm add -D @playwright/test @axe-core/playwright
pnpm exec playwright install chromium
```

## Page Object Model (POM)

Usar quando >5 specs referenciam mesma pagina. Locators semanticos:

```typescript
import { Page, Locator } from '@playwright/test'

export class DashboardPage {
  readonly page: Page
  readonly heading: Locator
  readonly statsCards: Locator
  readonly sidebar: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: /dashboard/i })
    this.statsCards = page.getByTestId('stat-card')
    this.sidebar = page.getByRole('navigation')
  }

  async goto() {
    await this.page.goto('/dashboard')
    await this.page.waitForLoadState('networkidle')
  }

  async getStatCount() {
    return this.statsCards.count()
  }
}
```

## Convencoes do time

| Regra | Exemplo |
|-------|---------|
| Nomes teste pt-BR | `deve carregar dashboard` |
| Semantic locators | `getByRole` > `getByTestId` > CSS |
| Zero `waitForTimeout` | Usar `waitForURL`, `waitForLoadState`, `waitForResponse` |
| Diretorio | `e2e/` na raiz |
| Package manager | `pnpm` |
| Auth helper obrigatorio | `e2e/helpers/auth.ts` |
| Acessibilidade | `@axe-core/playwright` em 3+ rotas criticas |
| Mobile | viewport 375px em pelo menos 1 spec por feature |
| Screenshots doc | viewport 1440x900 em `e2e/screenshots/` |

## Flaky Tests

### Quarentena

```typescript
test('flaky: busca complexa', async ({ page }) => {
  test.fixme(true, 'Flaky — Issue #123')
})

test('skip em CI', async ({ page }) => {
  test.skip(!!process.env.CI, 'Flaky em CI — Issue #123')
})
```

### Diagnostico

```bash
pnpm exec playwright test e2e/features/dashboard.spec.ts --repeat-each=10
pnpm exec playwright test e2e/features/dashboard.spec.ts --retries=3
```

### Causas Comuns

| Causa | Fix |
|-------|-----|
| Race condition | Usar auto-wait locators (`.click()` ja espera) |
| Network timing | `waitForResponse(r => r.url().includes('/api/...'))` |
| Animacao | `waitFor({ state: 'visible' })` antes de click |
| State stale | `beforeEach` com navegacao limpa |

## Auth por Provider

| Provider | Projetos | Detectar por |
|----------|----------|-------------|
| Firebase | projetos Firebase | `firebase` em dependencies |
| Better Auth | mayfair | `better-auth` em dependencies |
| Convex Auth | projetos Convex | `@convex-dev/auth` em dependencies |
| NextAuth/AuthJS | outros | `next-auth` em dependencies |

Login helper adapta automaticamente — regex flexivel no template cobre maioria dos casos.

## Report Template

Ao reportar resultados, usar formato:

```
## E2E Report — [data]
| Metrica | Valor |
|---------|-------|
| Total | X |
| Passed | Y (Z%) |
| Failed | A |
| Skipped | B |
| Duracao | Xm Ys |

### Falhas
| Teste | Arquivo | Erro |
|-------|---------|------|
| nome | `e2e/file.spec.ts:L` | mensagem |
```

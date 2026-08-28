---
description: Fix build errors — resolve erros de build/TypeScript com mudanças mínimas, sem refactoring.
---

# /build-fix — Resolver Erros de Build

## Missão
Build green com mudanças MÍNIMAS. Sem refactoring, sem architecture changes, sem melhorias.

## Workflow

### 1. Coletar Todos Erros
```bash
pnpm build 2>&1 | head -100
npx tsc --noEmit --pretty 2>&1 | head -100
```

### 2. Categorizar
| Tipo | Prioridade |
|------|-----------|
| Build completamente quebrado | CRITICAL |
| Type errors | HIGH |
| Lint warnings | MEDIUM |

### 3. Fix Strategy (MINIMAL CHANGES)
Para cada erro:
1. Ler mensagem — entender expected vs actual
2. Encontrar fix mínimo (type annotation, null check, import fix)
3. Verificar fix não quebra outro código
4. Iterar até build passar

### Fixes Comuns

| Erro | Fix |
|------|-----|
| `implicitly has 'any' type` | Adicionar type annotation |
| `Object is possibly 'undefined'` | Optional chaining `?.` ou null check |
| `Property does not exist` | Adicionar à interface ou `?` |
| `Cannot find module` | Check tsconfig paths, instalar pkg, fix import |
| `Type 'X' not assignable to 'Y'` | Parse/convert type |
| `Hook called conditionally` | Mover hooks pro top level |
| `'await' outside async` | Adicionar `async` |

### Recovery Nuclear
```bash
rm -rf .next node_modules/.cache && pnpm build
rm -rf node_modules pnpm-lock.yaml && pnpm install
npx eslint . --fix
```

## DO / DON'T

**DO:** Add types, add null checks, fix imports, fix config
**DON'T:** Refactoring, rename vars, add features, change logic, optimize

## Success
- `npx tsc --noEmit` exit 0
- `pnpm build` completa
- Zero novos erros
- Minimal lines changed (<5% do arquivo)

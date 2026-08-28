---
description: Verification loop — roda todas checagens de qualidade antes de PR. Build, types, lint, tests, security, diff.
---

# /verify — Loop de Verificação Completo

## Fases

### Fase 1: Build
```bash
pnpm build
```
STOP e fix se falhar.

### Fase 2: Type Check
```bash
npx tsc --noEmit
```
Reportar todos type errors.

### Fase 3: Lint
```bash
pnpm lint
```
Fix auto-fixable com `pnpm lint --fix`.

### Fase 4: Testes
```bash
pnpm test -- --coverage
```
Reportar total/passed/failed/coverage%.

### Fase 5: Security Scan
Grep por secrets hardcoded:
- `sk-`, `api_key=`, `password=`, `AKIA`, `ghp_`, `gho_`
- `console.log` em src/
- `.env` no staging

### Fase 6: Diff Review
```bash
git diff --stat
```
Revisar mudanças não intencionais, error handling faltando, edge cases.

## Formato Output

```
VERIFICATION REPORT
==================
Build:     [PASS/FAIL]
Types:     [PASS/FAIL] (X errors)
Lint:      [PASS/FAIL] (X warnings)
Tests:     [PASS/FAIL] (X/Y passed, Z% coverage)
Security:  [PASS/FAIL] (X issues)
Diff:      [X files changed]

Overall:   [READY/NOT READY] para PR

Issues:
1. ...
```

## Regras
- Rodar TODAS fases mesmo se uma falhar
- Reportar TUDO antes de sugerir fixes
- Só marcar READY se TODAS fases PASS
- FOMO check se feature voltada pro usuário

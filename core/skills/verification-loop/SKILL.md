---
name: verification-loop
description: Loop de verificação completo — build, types, lint, tests, security, diff. Rodar antes de PR.
---

# Verification Loop — Stack Padrão

## Quando Usar
- Após completar feature ou mudança significativa
- Antes de criar PR
- Após refactoring
- Quality gate check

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
Reportar TODOS type errors.

### Fase 3: Lint
```bash
pnpm lint
```

### Fase 4: Test Suite
```bash
pnpm test -- --coverage
```
Target: 80%+ coverage.

### Fase 5: Security Scan
Grep por:
- Hardcoded secrets (`sk-`, `api_key`, `password=`, `AKIA`, `ghp_`, `gho_`)
- `console.log` em `src/`
- `.env` no staging

### Fase 6: Diff Review
```bash
git diff --stat
```
- Mudanças não intencionais?
- Error handling faltando?
- Edge cases cobertos?
- FOMO elements aplicados (se feature usuário)?

## Output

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
```

## Regras
- Rodar TODAS fases mesmo se uma falhar
- Só READY se TODAS passam
- Continuous mode: rodar a cada 15min ou após major changes

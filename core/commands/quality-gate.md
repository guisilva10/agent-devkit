---
description: Quick quality check — build + types + lint + console.log scan. Rápido, pra rodar entre tasks.
---

# /quality-gate — Check Rápido de Qualidade

## Execução

Rodar em sequência, reportar tudo:

```bash
# 1. Build
pnpm build

# 2. Type Check
npx tsc --noEmit

# 3. Lint
pnpm lint

# 4. Console.log scan
grep -rn "console\.log" src/ --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" | grep -v "node_modules" | grep -v ".test."

# 5. TODO/FIXME scan
grep -rn "TODO\|FIXME\|HACK\|XXX" src/ --include="*.ts" --include="*.tsx" | grep -v "node_modules"
```

## Output

```
QUALITY GATE
============
Build:      [PASS/FAIL]
Types:      [PASS/FAIL]
Lint:       [PASS/FAIL]
Console.log: [X encontrados]
TODO/FIXME:  [X encontrados]

Status: [GREEN/YELLOW/RED]
```

- **GREEN**: Tudo passa, zero console.log
- **YELLOW**: Warnings ou TODOs mas build OK
- **RED**: Build ou types falham

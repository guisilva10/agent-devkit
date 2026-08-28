# Performance — Global Rules

## Web Vitals Targets
- LCP < 2.5s
- INP < 200ms
- CLS < 0.1
- Bundle < 200KB gzipped

## Model Selection (custo/perf)
- **Haiku**: tasks leves, workers, pair programming (90% capability, 3x savings)
- **Sonnet**: dev principal, orchestration, coding complexo
- **Opus**: decisões arquiteturais, reasoning profundo, research

## Context Window
Evitar últimos 20% do context window pra:
- Refactoring grande
- Feature multi-file
- Debug complexo

## React Performance
- `useMemo`/`useCallback` SÓ quando profiler prova necessidade
- `React.memo` só quando: renders frequentes + props geralmente iguais + render caro
- Split context: um por concern
- Keys estáveis (DB id, não array index)
- Virtualizar listas longas (>50 items) — `@tanstack/react-virtual`
- Lazy loading pra code splitting

## Database
- Sem N+1 queries
- Index foreign keys SEMPRE
- Cursor pagination (não OFFSET)
- `select` explícito (não `select *`)
- `.limit()` em queries user-facing
- Transactions curtas
- Batch inserts

## Bundle
- Dynamic imports pra routes
- Tree shaking
- Image optimization (next/image)
- Font subsetting

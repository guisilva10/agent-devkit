# Coding Style — Global Rules

## Imutabilidade (CRITICAL)
SEMPRE criar novos objetos, NUNCA mutar existentes. Spread operator pra updates.

## Princípios Core
- **KISS** — solução mais simples que funciona
- **DRY** — extrair lógica repetida (quando repetição é real, não especulativa)
- **YAGNI** — não construir antes de precisar

## Organização de Arquivos
- MUITOS ARQUIVOS PEQUENOS > POUCOS GRANDES
- 200-400 linhas típico, 800 max
- Organizar por feature/domain, não por tipo
- Alta coesão, baixo acoplamento

## Error Handling
- Tratar erros explicitamente em todo nível
- Mensagens user-friendly no UI
- Log detalhado no server
- Nunca engolir erros silenciosamente
- `try/catch` com `unknown` → narrow com `instanceof Error`

## Input Validation
- Validar TODO input em system boundaries
- Zod pra schema-based validation (TS)
- Fail fast com mensagens claras
- Nunca confiar em dados externos

## Naming
- Variables/functions: `camelCase` descritivo
- Booleans: `is`, `has`, `should`, `can` prefix
- Interfaces/Types/Components: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Custom hooks: `useCamelCase`
- Files: `kebab-case`
- DB columns: `snake_case`

## Code Smells — Evitar
- Deep nesting (>4 levels) → early returns
- Magic numbers → named constants
- Long functions (>50 lines) → split
- `any` → `unknown` + type guards
- `console.log` em prod → logging library
- Default exports → named exports

## Quality Checklist
- [ ] Código legível e bem nomeado
- [ ] Funções < 50 linhas
- [ ] Arquivos < 800 linhas
- [ ] Sem deep nesting (>4 levels)
- [ ] Error handling adequado
- [ ] Sem hardcoded values
- [ ] Sem mutação (immutable patterns)
- [ ] Imports absolutos `@/`

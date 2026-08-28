---
description: Test-Driven Development — escreve testes primeiro, implementa depois. RED → GREEN → REFACTOR.
---

# /tdd — Test-Driven Development Workflow

## Ciclo Obrigatório

```
RED    → Escrever teste que FALHA
GREEN  → Implementação MÍNIMA pra passar
REFACTOR → Melhorar sem quebrar testes
```

## Workflow Completo

### 1. Mapear User Journeys
- Identificar fluxos críticos do usuário
- Priorizar por impacto e risco
- Documentar edge cases

### 2. Escrever Test Cases
Padrão AAA (Arrange-Act-Assert):

```typescript
test('retorna array vazio quando nenhum item match query', () => {
  // Arrange
  const items: Item[] = []

  // Act
  const result = searchItems(items, 'nonexistent')

  // Assert
  expect(result).toEqual([])
})
```

### 3. RED — Validar Falha
- Rodar teste: DEVE falhar
- Se passar sem implementação → teste tá errado
- Commit: `test: add failing test for [feature]`

### 4. GREEN — Implementar
- Código MÍNIMO pra teste passar
- Sem otimização prematura
- Sem features extras
- Commit: `feat: implement [feature]`

### 5. REFACTOR — Melhorar
- Limpar código mantendo testes green
- Extrair utilities se necessário
- Commit: `refactor: clean up [feature]`

### 6. Coverage Check
- Target: 80%+ (branches, functions, lines, statements)
- `pnpm test -- --coverage`

## Edge Cases Obrigatórios (8)

1. `null` / `undefined` inputs
2. Empty arrays/strings/objects
3. Invalid types
4. Boundary values (0, -1, MAX_INT)
5. Error paths (network fail, timeout)
6. Race conditions (async)
7. Large datasets
8. Special characters / unicode

## Testing Patterns

### Unit Test (Vitest)
```typescript
import { describe, it, expect } from 'vitest'
import { calculateTotal } from './calculator'

describe('calculateTotal', () => {
  it('sums items correctly', () => {
    expect(calculateTotal([{ price: 10 }, { price: 20 }])).toBe(30)
  })

  it('returns 0 for empty array', () => {
    expect(calculateTotal([])).toBe(0)
  })
})
```

### Integration Test (API)
```typescript
import { testClient } from '@/test/helpers'

test('POST /api/leads creates lead', async () => {
  const res = await testClient.post('/api/leads', {
    body: { name: 'Test', email: 'test@test.com' }
  })
  expect(res.status).toBe(201)
  expect(res.body.data).toHaveProperty('id')
})
```

## Regras
- **Testes ANTES de código** — sempre
- **Fix implementação, não testes** (a menos que teste esteja errado)
- **Test behavior, não implementation details**
- **Semantic locators** (role, label) > CSS selectors
- **Cada teste isolado** — sem dependência entre testes

---
name: tdd-workflow
description: TDD completo — RED→GREEN→REFACTOR, edge cases, coverage 80%+, git checkpoints. Workflow obrigatório pra lógica de negócio.
---

# TDD Workflow — Stack Padrão

## Quando Ativar
- Nova feature com lógica de negócio
- Bug fix (escrever teste que reproduz antes de fixar)
- Refactoring de lógica existente

## Ciclo Core

### RED — Escrever teste que FALHA
```typescript
test('calcula desconto corretamente pra plano anual', () => {
  const result = calculateDiscount({ plan: 'annual', price: 100 })
  expect(result).toBe(80)
})
```
Rodar: DEVE falhar.
Commit: `test: add failing test for annual discount calculation`

### GREEN — Implementação MÍNIMA
```typescript
export function calculateDiscount({ plan, price }: DiscountInput): number {
  if (plan === 'annual') return price * 0.8
  return price
}
```
Rodar: DEVE passar.
Commit: `feat: implement annual discount calculation`

### REFACTOR — Melhorar mantendo green
Commit: `refactor: extract discount rates to constants`

## Edge Cases Obrigatórios
1. `null` / `undefined`
2. Empty arrays/strings
3. Invalid types
4. Boundary values (0, -1, MAX)
5. Error paths (network, timeout)
6. Race conditions (async)
7. Large datasets
8. Special characters

## Coverage Target
- 80%+ branches, functions, lines, statements
- `pnpm test -- --coverage`

## Testing Patterns

### Unit (Vitest)
```typescript
describe('calculateDiscount', () => {
  it('aplica 20% desconto pra anual', () => {
    expect(calculateDiscount({ plan: 'annual', price: 100 })).toBe(80)
  })
  it('retorna preço cheio pra mensal', () => {
    expect(calculateDiscount({ plan: 'monthly', price: 100 })).toBe(100)
  })
  it('retorna 0 pra preço 0', () => {
    expect(calculateDiscount({ plan: 'annual', price: 0 })).toBe(0)
  })
})
```

### Integration (API)
```typescript
test('POST /api/leads cria lead', async () => {
  const res = await fetch('/api/leads', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test', email: 'test@test.com' })
  })
  expect(res.status).toBe(201)
  const data = await res.json()
  expect(data).toHaveProperty('id')
})
```

## Regras
- Testes ANTES de código — SEMPRE
- Fix implementação, não testes
- Test behavior > implementation details
- Cada teste isolado
- AAA pattern (Arrange-Act-Assert)

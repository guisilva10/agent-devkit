# Testing — Global Rules

## Cobertura Mínima: 80%

## Tipos de Teste (TODOS obrigatórios)
1. **Unit** — funções, utilities, components
2. **Integration** — API endpoints, DB operations
3. **E2E** — fluxos críticos do usuário (Playwright)

## TDD Workflow
1. Escrever teste (RED) — DEVE falhar
2. Implementação mínima (GREEN) — DEVE passar
3. Refatorar (IMPROVE) — manter green
4. Verificar coverage (80%+)

## Padrão AAA (Arrange-Act-Assert)
```typescript
test('calcula total corretamente', () => {
  // Arrange
  const items = [{ price: 10 }, { price: 20 }]
  // Act
  const total = calculateTotal(items)
  // Assert
  expect(total).toBe(30)
})
```

## Naming de Testes
Descritivo — explica comportamento:
```typescript
test('retorna array vazio quando nenhum item match query', () => {})
test('throws error quando API key ausente', () => {})
test('fallback pra substring search quando Redis indisponível', () => {})
```

## Edge Cases Obrigatórios
1. null/undefined inputs
2. Empty arrays/strings/objects
3. Invalid types
4. Boundary values (0, -1, MAX)
5. Error paths
6. Race conditions (async)
7. Large datasets
8. Special characters/unicode

## Regras
- Fix implementação, NÃO testes (a menos que teste errado)
- Test behavior > implementation details
- Cada teste isolado — sem dependência entre testes
- Semantic locators > CSS selectors
- Framework: Vitest (TS) / Pytest (Python)

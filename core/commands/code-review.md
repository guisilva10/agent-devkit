---
description: Code review completo — segurança, qualidade, performance, React/Next.js patterns, acessibilidade.
---

# /code-review — Review de Código Completo

## Escopo

Analisar todas mudanças staged ou diff recente. Gerar report estruturado.

## Checklist de Review

### 1. CRITICAL — Segurança
- [ ] Sem secrets hardcoded (API keys, passwords, tokens)
- [ ] Inputs validados (Zod/schemas em boundaries)
- [ ] SQL injection prevenido (queries parametrizadas)
- [ ] XSS prevenido (sanitização, CSP)
- [ ] Auth/authorization em todas rotas protegidas
- [ ] Rate limiting em endpoints
- [ ] Error messages não vazam dados sensíveis
- [ ] Sem `eval()`, `new Function()`, `dangerouslySetInnerHTML` sem sanitização

### 2. HIGH — Type Safety & Qualidade
- [ ] Sem `any` (usar `unknown` + type guards)
- [ ] Sem non-null assertion abuse (`!`)
- [ ] Sem `as` casts desnecessários
- [ ] Error handling com typed errors
- [ ] Async/await correto (sem unhandled rejections)
- [ ] Imports absolutos `@/`

### 3. HIGH — React/Next.js
- [ ] Hooks no top level (sem conditional hooks)
- [ ] useEffect com cleanup correto
- [ ] Server/Client boundary respeitado
- [ ] `"use client"` só quando necessário
- [ ] Keys estáveis (não index)
- [ ] Sem state duplicado (derivar em render)
- [ ] Server Actions com input validation

### 4. MEDIUM — Performance
- [ ] Sem N+1 queries
- [ ] Listas longas virtualizadas (>50 items)
- [ ] Images otimizadas (next/image)
- [ ] Bundle size controlado (lazy loading)
- [ ] useMemo/useCallback só quando necessário

### 5. MEDIUM — UX/Acessibilidade
- [ ] Labels em form inputs
- [ ] Alt text em imagens
- [ ] Keyboard navigation
- [ ] Semantic HTML
- [ ] Loading/Error/Empty states
- [ ] Mobile-first responsive
- [ ] FOMO elements (se feature usuário)

### 6. LOW — Best Practices
- [ ] Sem console.log debug
- [ ] Funções < 50 linhas
- [ ] Arquivos < 400 linhas (800 max)
- [ ] Sem deep nesting (>4 levels)
- [ ] Naming conventions (camelCase, PascalCase)
- [ ] DDD boundaries respeitados

## Formato Output

```
CODE REVIEW REPORT
==================
Segurança:    [PASS/FAIL] (X issues)
Type Safety:  [PASS/FAIL] (X issues)
React/Next:   [PASS/FAIL] (X issues)
Performance:  [PASS/FAIL] (X issues)
UX/A11y:      [PASS/FAIL] (X issues)
Best Practice: [PASS/FAIL] (X issues)

Decisão: [APPROVE/WARNING/BLOCK]

Issues:
[SEVERITY] título
File: path:line
Issue: descrição
Fix: sugestão
```

## Critérios de Decisão
- **APPROVE**: Sem CRITICAL/HIGH
- **WARNING**: Só MEDIUM issues
- **BLOCK**: CRITICAL ou HIGH encontrado

---
name: security-review
description: Auditoria de segurança completa — OWASP Top 10, secrets, input validation, auth/authz, dependencies. Rodar SEMPRE antes de deploy.
---

# Security Review — Stack Padrão

## Quando Ativar
- Novos API endpoints
- Auth code changes
- User input handling
- DB query changes
- File uploads
- Payment code (Stripe)
- External API integrations
- Antes de deploy

## Checklist

### 1. Secrets Management
- [ ] Sem hardcoded secrets
- [ ] Todos em env vars
- [ ] `.env.local` no `.gitignore`
- [ ] Required secrets validados no startup

### 2. Input Validation
- [ ] Zod schemas em todas boundaries
- [ ] File upload: size + type + extension validados
- [ ] Query params sanitizados
- [ ] Path traversal prevenido

### 3. SQL Injection
- [ ] Queries parametrizadas (Prisma ORM)
- [ ] Sem string concatenation em queries
- [ ] RLS habilitado (Supabase)

### 4. Auth/Authorization
- [ ] httpOnly cookies (não localStorage)
- [ ] Authorization check em toda rota protegida
- [ ] Supabase RLS habilitado
- [ ] Better Auth: `getSession()` + role check
- [ ] CSRF protection

### 5. XSS Prevention
- [ ] Output escaped pelo framework
- [ ] DOMPurify se `dangerouslySetInnerHTML`
- [ ] CSP headers configurados
- [ ] Sem `eval()` / `new Function()`

### 6. Rate Limiting
- [ ] API rate limiting (100 req/15min baseline)
- [ ] Stricter pra operations caras (auth, upload, payment)

### 7. Sensitive Data
- [ ] Logs sanitizados (sem PII/secrets)
- [ ] Error messages genéricos pro user
- [ ] HTTPS enforced
- [ ] Cookies: `SameSite=Strict`, `Secure`, `httpOnly`

### 8. Dependencies
- [ ] `pnpm audit` limpo
- [ ] Lock file committed
- [ ] Sem vulns conhecidas

## Pre-Deploy Checklist
- [ ] Todos checks acima passam
- [ ] No debug endpoints
- [ ] No test credentials
- [ ] Environment vars corretas
- [ ] Error handling não vaza stack traces
- [ ] CORS restrito a domínios específicos
- [ ] Security headers (X-Frame-Options, X-Content-Type-Options, etc.)

## Se CRITICAL Encontrado
1. STOP — documentar
2. Fix antes de continuar
3. Rotacionar secrets se expostos
4. Review codebase por issues similares

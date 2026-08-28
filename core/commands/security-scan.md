---
description: Security scan — detecta vulnerabilidades OWASP Top 10, secrets, input validation, auth/authz issues.
---

# /security-scan — Auditoria de Segurança

## Workflow

### 1. Scan Inicial
```bash
pnpm audit --audit-level=high 2>/dev/null || npm audit --audit-level=high
```

### 2. OWASP Top 10 Check

| # | Vuln | O que verificar |
|---|------|----------------|
| 1 | Injection | Queries parametrizadas? Input sanitizado? ORM seguro? |
| 2 | Broken Auth | Passwords hasheados (bcrypt/argon2)? JWT validado? Sessions seguras? |
| 3 | Sensitive Data | HTTPS? Secrets em env vars? PII encriptado? Logs sanitizados? |
| 4 | XXE | XML parsers configurados? External entities desabilitadas? |
| 5 | Broken Access | Auth em toda rota? CORS correto? RLS habilitado? |
| 6 | Misconfiguration | Debug off em prod? Security headers? Default creds? |
| 7 | XSS | Output escaped? CSP set? Auto-escaping do framework? |
| 8 | Insecure Deserialization | User input deserializado de forma segura? |
| 9 | Known Vulns | Dependencies atualizadas? npm audit limpo? |
| 10 | Insufficient Logging | Security events logados? Alertas configurados? |

### 3. Code Pattern Review

| Pattern | Severidade | Fix |
|---------|-----------|-----|
| Hardcoded secrets | CRITICAL | `process.env.VAR` |
| Shell cmd com user input | CRITICAL | Safe APIs ou `execFile` |
| String-concat SQL | CRITICAL | Queries parametrizadas |
| `innerHTML = userInput` | HIGH | `textContent` ou DOMPurify |
| `fetch(userProvidedUrl)` | HIGH | Whitelist domains |
| Plaintext password compare | CRITICAL | `bcrypt.compare()` |
| No auth check on route | CRITICAL | Add auth middleware |
| No rate limiting | HIGH | Rate limiter |
| Logging passwords/secrets | MEDIUM | Sanitize log output |

### 4. Princípios
1. **Defense in Depth** — múltiplas camadas
2. **Least Privilege** — permissões mínimas
3. **Fail Securely** — erros não expõem dados
4. **Don't Trust Input** — validar tudo
5. **Update Regularly** — deps atualizadas

## Resposta Emergencial
Se CRITICAL encontrado:
1. Documentar com report detalhado
2. Alertar imediatamente
3. Prover código seguro de exemplo
4. Verificar remediação
5. Rotacionar secrets se expostos

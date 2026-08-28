# Security — Global Rules

## Checklist Obrigatório (antes de qualquer commit)
- [ ] Sem secrets hardcoded (API keys, passwords, tokens)
- [ ] Todos inputs validados
- [ ] SQL injection prevenido (queries parametrizadas)
- [ ] XSS prevenido (sanitized HTML)
- [ ] CSRF protection habilitado
- [ ] Auth/authorization verificado
- [ ] Rate limiting em endpoints
- [ ] Error messages não vazam dados sensíveis

## Secret Management
- NUNCA hardcode secrets em source code
- SEMPRE usar environment variables
- Validar secrets no startup
- Rotacionar secrets expostos imediatamente
- `.env` em `.gitignore` SEMPRE

## Patterns Perigosos — Flag Imediato

| Pattern | Severidade | Fix |
|---------|-----------|-----|
| Hardcoded secrets | CRITICAL | `process.env.VAR` |
| Shell cmd + user input | CRITICAL | Safe APIs / `execFile` |
| String-concat SQL | CRITICAL | Queries parametrizadas |
| `innerHTML = userInput` | HIGH | `textContent` / DOMPurify |
| `fetch(userProvidedUrl)` | HIGH | Whitelist domains |
| Plaintext password | CRITICAL | `bcrypt.compare()` |
| No auth check | CRITICAL | Auth middleware |
| `eval()` / `new Function()` | CRITICAL | Remover |
| `dangerouslySetInnerHTML` | HIGH | DOMPurify sanitize |
| localStorage pra tokens | HIGH | httpOnly cookies |

## Resposta se CRITICAL encontrado
1. STOP imediatamente
2. Documentar com report
3. Fix antes de continuar
4. Rotacionar secrets se expostos
5. Review codebase inteiro por issues similares

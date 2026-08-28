---
description: Feature development workflow completo — plan → TDD → implement → review → verify → commit → PR.
argument-hint: "[descrição da feature]"
---

# /feature-dev — Workflow Completo de Feature

## Pipeline

### 1. Plan (/plan)
- Analisar requisitos
- Buscar padrões existentes no codebase
- Criar plano com steps específicos
- **ESPERAR confirmação**

### 2. Branch
```bash
git checkout -b feat/<feature-name>
```

### 3. TDD (/tdd)
- Escrever testes primeiro (RED)
- Implementar mínimo (GREEN)
- Refatorar (REFACTOR)
- Coverage 80%+

### 4. Implement
- Seguir DDD Modular (features/, domain/, application/, infrastructure/, presentation/)
- Clean Architecture (domain não depende infra)
- Mobile-first responsive
- Loading/Error/Empty states
- FOMO elements se feature voltada pro usuário
- Acessibilidade básica (labels, alt, keyboard)

### 5. Self-Review
- Verificar coding standards
- Remover console.log
- Verificar types (sem `any`)
- Imports absolutos `@/`

### 6. Code Review (/code-review)
- Security check
- Type safety
- React/Next.js patterns
- Performance
- Acessibilidade

### 7. Verify (/verify)
- Build passa
- Types OK
- Lint OK
- Tests passam
- Security clean
- Diff review

### 8. Commits (por feature)
```bash
git add <arquivos-feature-A>
git commit -m "feat: add feature A"

git add <arquivos-fix>
git commit -m "fix: correct bug X"
```
Conventional commits. Subject max 50 chars. Co-Authored-By AI.

### 9. Push + PR
```bash
git push -u origin feat/<feature-name>
gh pr create --title "feat: ..." --body "..."
```

### 10. Sync
- MCP tasks: criar/atualizar
- Obsidian: atualizar nota projeto

## Regras
- Build OBRIGATÓRIO antes commits
- Commits por feature (nunca 1 commit gigante)
- PR obrigatório (nunca push direto main)
- Session summary ao finalizar

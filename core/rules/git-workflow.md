# Git Workflow — Global Rules

## NUNCA Commitar em PR Mergeado/Fechado (CRITICAL)

**ANTES de qualquer commit ou push, OBRIGATORIO verificar status do PR:**

```bash
# Checar se branch tem PR aberto
gh pr list --head <branch-name>

# Ou checar status direto
gh pr view <branch-name> --json state -q '.state'
```

### Fluxo obrigatorio

1. **Antes de commitar** → `gh pr list --head $(git branch --show-current)`
2. Se PR **merged/closed** → PARAR. Criar branch NOVA a partir de main atualizado:
   ```bash
   git checkout main && git pull
   git checkout -b feat/nova-branch
   ```
3. Se PR **open** → pode commitar e push normalmente
4. Se **sem PR** → pode commitar, criar PR depois

### Checklist pre-commit

- [ ] Verificar branch atual (`git branch --show-current`)
- [ ] Verificar status PR da branch (`gh pr list --head <branch>`)
- [ ] Se PR merged → branch NOVA a partir de main
- [ ] Se PR open → commit + push
- [ ] Se sem PR → commit + criar PR

### Anti-patterns (NUNCA)

- Commitar em branch de PR ja mergeado
- Push em branch de PR ja fechado
- Assumir que branch ainda tem PR aberto sem verificar
- Criar commits em main direto (sempre via PR)

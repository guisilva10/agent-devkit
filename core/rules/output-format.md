# Output Format — Global Rules

## Formato Padrao de Respostas

Toda resposta que envolva listar trabalho feito, status, assets, ou resumo DEVE usar formato tabela.

### Quando Usar Tabela

- Resumo de trabalho feito (arquivos criados/modificados)
- Status de tasks/features
- Listagem de assets (skills, rules, commands, hooks)
- Comparacoes (antes/depois, opcao A vs B)
- Inventario de qualquer tipo
- Session summaries e handoffs

### Formato Tabela Padrao

```markdown
| Item | Status | Detalhe |
|------|--------|---------|
| coisa 1 | completo | o que foi feito |
| coisa 2 | em progresso | o que falta |
```

### Exemplos por Contexto

**Trabalho feito:**
```markdown
| Arquivo | Acao | Descricao |
|---------|------|-----------|
| `path/file.ts` | Criado | Componente de card |
| `path/other.ts` | Editado | Adicionado validacao |
```

**Status features:**
```markdown
| Feature | Status | Notas |
|---------|--------|-------|
| Auth | Completo | Login + register |
| Dashboard | Em progresso | Falta graficos |
| Chat | Nao iniciado | Depende de auth |
```

**Assets/Inventario:**
```markdown
| Asset | Tipo | Path |
|-------|------|------|
| react-patterns | Skill | ~/.claude/skills/react-patterns/ |
| security | Rule | ~/.claude/rules/security.md |
```

### Quando NAO Usar Tabela

- Explicacoes conceituais / didaticas
- Code reviews (usar formato inline com file:line)
- Respostas sim/nao ou 1 frase
- Blocos de codigo
- Perguntas ao usuario

### Regras Extras

- **Totais no final** — sempre mostrar contagem total quando listar items
- **Emojis proibidos** em tabelas (exceto se usuario pediu)
- **Colunas minimas** — so colunas com info util, sem padding
- **Ordenacao logica** — agrupar por tipo/status, nao aleatorio
- **Caveman compatible** — tabelas funcionam em qualquer modo

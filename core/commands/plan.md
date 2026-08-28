---
description: Planeja implementação — analisa requisitos, riscos, cria plano step-by-step. ESPERA confirmação antes de codar.
argument-hint: "[descrição feature | path/to/*.prd.md]"
---

# /plan — Planejamento de Implementação

## O que faz

1. **Restata requisitos** — clarifica o que precisa ser construído
2. **Analisa codebase** — busca padrões existentes pra seguir
3. **Cria plano faseado** — steps específicos com file paths
4. **Identifica riscos** — blockers e mitigações
5. **ESPERA confirmação** — NÃO toca código sem aprovação

## Workflow

### 1. Análise de Requisitos
- Entender feature request completamente
- Listar assumptions e constraints
- Identificar critérios de sucesso

### 2. Review Arquitetura
- Analisar estrutura DDD existente (features/, shared/, app/)
- Identificar bounded contexts afetados
- Revisar implementações similares no projeto
- Considerar padrões reutilizáveis

### 3. Pattern Grounding
Antes de escrever plano, buscar convenções do codebase:

| Categoria | O que capturar |
|-----------|---------------|
| Naming | Arquivo, função, type naming na área afetada |
| Error handling | Como falhas são tratadas |
| Data access | Repository, service, query patterns |
| Tests | Localização, framework, fixtures, assertion style |
| UI patterns | Componentes, hooks, state management |

### 4. Breakdown em Steps
Cada step com:
- Ação clara e específica
- File path e localização
- Dependências entre steps
- Complexidade estimada
- Riscos potenciais

## Formato Output

```markdown
# Plano: [Feature Name]

## Overview
[2-3 frases resumo]

## Requisitos
- [Req 1]
- [Req 2]

## Mudanças Arquiteturais
- [Mudança 1: file path + descrição]

## Steps de Implementação

### Fase 1: [Nome]
1. **[Step]** (File: path/to/file.ts)
   - Ação: Específica
   - Por quê: Razão
   - Deps: Nenhum / Requer step X
   - Risco: Baixo/Médio/Alto

### Fase 2: [Nome]
...

## Estratégia de Testes
- Unit: [arquivos]
- Integration: [fluxos]
- E2E: [jornadas]

## Riscos & Mitigações
- **Risco**: [desc] → Mitigação: [como]

## Critérios de Sucesso
- [ ] Critério 1
- [ ] Build passa
- [ ] Testes passam
- [ ] FOMO elements aplicados (se feature usuário)
```

## IMPORTANTE
- **NUNCA** começar a codar sem confirmação explícita
- Seguir DDD Modular + Clean Architecture do projeto
- Considerar mobile-first
- Incluir FOMO check se feature voltada pro usuário

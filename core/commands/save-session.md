---
description: Salva estado sessao atual em ~/.claude/session-data/ para retomar depois com contexto completo.
---

# Save Session

Captura tudo da sessao — o que foi feito, o que funcionou, o que falhou, o que falta — e salva em arquivo datado pra proxima sessao retomar exatamente de onde parou.

## Quando Usar

- Fim de sessao antes de fechar Claude Code
- Antes de atingir limite de contexto
- Apos resolver problema complexo que precisa lembrar
- Handoff de contexto pra sessao futura

## Processo

### Step 1: Coletar contexto

- Arquivos modificados (git diff ou memoria da conversa)
- O que foi discutido, tentado, decidido
- Erros encontrados e como resolvidos (ou nao)
- Status atual de build/tests

### Step 2: Criar pasta sessions

```bash
mkdir -p ~/.claude/session-data
```

### Step 3: Criar arquivo sessao

Arquivo: `~/.claude/session-data/YYYY-MM-DD-<short-id>-session.tmp`

Short-id: letras minusculas, digitos, hifens (8+ chars). Ex: `frontend-auth-1`, `skai-quiz-fix`

Exemplo completo: `2026-06-23-skai-core-features-session.tmp`

### Step 4: Preencher TODAS secoes abaixo

Nao pular secoes — escrever "Nada" ou "N/A" se secao vazia. Arquivo incompleto pior que secao honestamente vazia.

### Step 5: Mostrar pro usuario

```
Sessao salva em [path]
Ta preciso? Quer corrigir ou adicionar algo?
```

## Formato Arquivo

```markdown
# Sessao: YYYY-MM-DD

**Inicio:** [hora aprox]
**Atualizado:** [hora atual]
**Projeto:** [nome ou path]
**Topico:** [resumo 1 linha]

---

## O Que Estamos Construindo

[1-3 paragrafos. Contexto suficiente pra alguem sem memoria da sessao entender o objetivo.]

---

## O Que FUNCIONOU (com evidencia)

[So coisas confirmadas funcionando. Pra cada item: POR QUE sabe que funciona.]

- **[coisa]** — confirmado por: [evidencia especifica]

Se nada confirmado: "Nada confirmado funcionando ainda."

---

## O Que NAO Funcionou (e por que)

[SECAO MAIS IMPORTANTE. Cada approach tentado que falhou com razao EXATA.]

- **[approach]** — falhou porque: [razao exata / mensagem erro]

Se nada falhou: "Nenhum approach falhou ainda."

---

## O Que NAO Foi Tentado Ainda

[Approaches promissores nao tentados. Ideias da conversa. Alternativas.]

- [approach / ideia]

Se nada: "Nenhum approach nao-tentado identificado."

---

## Estado Atual dos Arquivos

| Arquivo | Status | Notas |
|---------|--------|-------|
| `path/file.ts` | Completo | [o que faz] |
| `path/file.ts` | Em progresso | [o que falta] |
| `path/file.ts` | Quebrado | [o que ta errado] |
| `path/file.ts` | Nao iniciado | [planejado] |

Se nenhum arquivo tocado: "Nenhum arquivo modificado."

---

## Decisoes Tomadas

- **[decisao]** — motivo: [por que escolhido sobre alternativas]

Se nenhuma: "Nenhuma decisao significativa."

---

## Blockers & Perguntas Abertas

- [blocker / pergunta]

Se nenhum: "Sem blockers ativos."

---

## Proximo Passo Exato

[Coisa mais importante a fazer ao retomar. Preciso o suficiente pra zero thinking sobre onde comecar.]

---

## Notas Ambiente (opcional)

[Comandos, env vars, servicos necessarios. Pular se setup padrao.]
```

## Notas

- Cada sessao gera arquivo proprio — nunca append em sessao anterior
- "O Que NAO Funcionou" e secao mais critica — previne retry cego
- Se salvar mid-session, marcar items in-progress claramente
- Arquivo e lido pelo `/resume-session` na proxima sessao

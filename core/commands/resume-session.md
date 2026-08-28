---
description: Carrega sessao mais recente de ~/.claude/session-data/ e retoma trabalho com contexto completo.
---

# Resume Session

Carrega ultimo estado de sessao salvo e orienta completamente antes de fazer qualquer trabalho.
Contraparte do `/save-session`.

## Quando Usar

- Iniciando sessao nova pra continuar trabalho anterior
- Apos iniciar sessao fresca por limite de contexto
- Recebendo handoff de sessao de outra fonte

## Uso

```
/resume-session                          # carrega mais recente de ~/.claude/session-data/
/resume-session 2026-06-23               # carrega mais recente daquela data
/resume-session ~/.claude/session-data/2026-06-23-skai-fix-session.tmp  # arquivo especifico
```

## Processo

### Step 1: Encontrar arquivo

Se sem argumento:
1. Checar `~/.claude/session-data/`
2. Pegar arquivo `*-session.tmp` mais recente (por data modificacao)
3. Se pasta nao existe ou vazia:
   ```
   Nenhum arquivo de sessao em ~/.claude/session-data/
   Rode /save-session ao final da sessao pra criar um.
   ```

Se argumento fornecido:
- Parece data (YYYY-MM-DD) → buscar arquivo daquela data
- Parece path → ler direto
- Nao encontrado → reportar e parar

### Step 2: Ler arquivo completo

Ler inteiro. Nao resumir ainda.

### Step 3: Confirmar entendimento

Responder com briefing estruturado:

```
SESSAO CARREGADA: [path]
════════════════════════════════════

PROJETO: [nome / topico]

O QUE ESTAMOS CONSTRUINDO:
[2-3 frases resumo proprio]

ESTADO ATUAL:
✅ Funcionando: [count] items confirmados
🔄 Em progresso: [lista arquivos]
⬜ Nao iniciado: [lista planejados]

NAO TENTAR DE NOVO:
❌ [approach falho] — [razao]

BLOCKERS / PERGUNTAS:
[lista]

PROXIMO PASSO:
[passo exato se definido]
[se nao: "Proximo passo nao definido — revisar 'Nao Tentado' e 'Blockers' antes de comecar"]

════════════════════════════════════
Pronto pra continuar. O que quer fazer?
```

### Step 4: Esperar usuario

NAO comecar automaticamente. NAO tocar arquivos. Esperar usuario dizer o que fazer.

Se proximo passo definido e usuario diz "continua" → seguir passo exato.
Se nao definido → perguntar onde comecar, sugerir algo de "Nao Tentado".

## Edge Cases

**Multiplas sessoes mesma data:** carregar mais recente por data modificacao.

**Arquivo referencia arquivos que nao existem:** avisar no briefing — "AVISO: `path/file.ts` referenciado na sessao mas nao encontrado no disco."

**Sessao com mais de 7 dias:** avisar — "AVISO: Sessao de N dias atras. Coisas podem ter mudado."

**Arquivo vazio ou malformado:** "Arquivo de sessao encontrado mas vazio ou ilegivel. Crie novo com /save-session."

## Notas

- Nunca modificar arquivo ao carregar — e registro historico read-only
- Formato briefing fixo — nao pular secoes mesmo se vazias
- "Nao Tentar De Novo" SEMPRE mostrado — critico demais pra perder
- Apos retomar, usuario pode rodar `/save-session` de novo no final

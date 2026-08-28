# Mapeamento entre harnesses

Referência de como cada conceito do Claude Code é traduzido para as outras três ferramentas, e o que cada uma realmente suporta.

## Convergência

As quatro ferramentas convergiram para formatos quase iguais:

- **`SKILL.md` com frontmatter `name` + `description`** é idêntico nas quatro
- **Codex e Antigravity** leem o mesmo diretório `.agents/skills`
- **VS Code Copilot** lê `~/.copilot` e também `~/.claude`
- **Codex** usa os mesmos nomes de evento de hook do Claude Code (`PreToolUse`, `PostToolUse`, `SessionStart`, `Stop`…)

O que muda de verdade: onde o arquivo mora, e o protocolo de resposta dos hooks.

## Instruções e regras

| | Arquivo | Carrega diretório de regras? |
|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` | Sim — `~/.claude/rules/*.md` |
| Codex | `~/.codex/AGENTS.md` | Não → regras inlined no AGENTS.md |
| Antigravity | `plugins/agent-devkit/rules/AGENTS.md` | Só via plugin → inlined |
| Copilot | `~/.copilot/AGENTS.md` | Sim — `instructions/*.instructions.md` com `applyTo` |

Para Copilot as regras saem duas vezes: inlined no `AGENTS.md` (sempre ativas) e como arquivos `.instructions.md` com glob `applyTo`, para anexarem por tipo de arquivo. Ex.: `typescript-react` só entra em `**/*.{ts,tsx,js,jsx}`.

## Agentes

Só Claude Code e Copilot têm arquivo de subagente. Nas outras duas, cada persona vira uma skill `role-<nome>` — invocável explicitamente, com o mesmo conteúdo.

| | Formato |
|---|---|
| Claude Code | `~/.claude/agents/<id>.md` (frontmatter `name`, `description`, `model`) |
| Copilot | `~/.copilot/agents/<id>.agent.md` (frontmatter `name`, `description`) |
| Codex | skill `~/.agents/skills/role-<id>/SKILL.md` |
| Antigravity | skill `plugins/agent-devkit/skills/role-<id>/SKILL.md` |

Na conversão para skill, os blocos `<example>` do frontmatter são removidos da `description` — eles servem ao roteamento de subagente do Claude Code e só ocupariam contexto nas outras.

## Comandos

| | Formato | Como chama |
|---|---|---|
| Claude Code | `~/.claude/commands/<nome>.md` | `/<nome>` |
| Codex | `~/.codex/prompts/<nome>.md` | `/<nome>` |
| Copilot | `~/.copilot/prompts/<nome>.prompt.md` (`mode: agent`) | `/<nome>` |
| Antigravity | skill `cmd-<nome>` | por nome, sem barra |

Antigravity não tem slash commands. Vira skill com o nome prefixado, então o agente pode acionar quando o pedido casar com a descrição.

## Hooks

Os eventos:

| Evento | Claude | Codex | Antigravity | Copilot |
|---|---|---|---|---|
| SessionStart | sim | sim | não → `PreInvocation` | sim |
| UserPromptSubmit | sim | sim | `PreInvocation` | sim |
| PreToolUse | sim | sim | sim | sim |
| PostToolUse | sim | sim | sim | sim |
| Stop | sim | sim | sim | sim |
| SubagentStart/Stop | sim | sim | não | — |

O `session-context` é registrado em `PreInvocation` no Antigravity, e só injeta quando `invocationNum <= 1` — senão repetiria o lembrete a cada chamada de modelo.

### Nomes de ferramenta

O matcher casa com o nome da ferramenta, que muda:

| Conceito | Claude / Codex / Copilot | Antigravity |
|---|---|---|
| Shell | `Bash` | `run_command`, `run_terminal_command`, `shell` |
| Editar arquivo | `Edit` | `edit_file`, `replace_file_content` |
| Escrever arquivo | `Write` | `write_file`, `create_file`, `write_to_file` |
| Ler arquivo | `Read` | `view_file`, `read_file` |

`core/hooks/lib/payload.js` traduz no sentido inverso (canonicaliza para os nomes do Claude) para que o hook enxergue sempre `Bash` / `Edit` / `Write`. O instalador traduz no sentido direto ao escrever o matcher no `hooks.json` do Antigravity.

### Protocolo de resposta

| | Bloquear | Liberar | Avisar sem bloquear |
|---|---|---|---|
| Claude / Codex / Copilot | exit 2, motivo no stderr | exit 0 | exit 2 com a mensagem |
| Antigravity | `{"decision":"deny","reason":"…"}` | `{"decision":"allow"}` | `{}` + stderr |

Um hook do Antigravity **nunca** deve sair com exit 2 — a resposta é sempre JSON no stdout. É por isso que os hooks chamam `hook.deny()` / `hook.allow()` / `hook.report()` em vez de mexer em exit code direto.

### Payload de entrada

| Campo | Claude / Codex | Antigravity |
|---|---|---|
| Evento | `hook_event_name` | (implícito) |
| Ferramenta | `tool_name` | `toolCall.name` |
| Argumentos | `tool_input` | `toolCall.args` |
| Caminho do arquivo | `file_path` | `TargetFile`, `AbsolutePath` |
| Comando shell | `command` | `CommandLine` |
| Diretório | `cwd` | `workspacePaths[0]` |

O normalizador varre um conjunto de chaves candidatas em vez de assumir uma só, então mudanças de nome nos argumentos não quebram os hooks.

## MCP servers

| | Arquivo | Formato |
|---|---|---|
| Claude Code | `~/.claude/settings.json` | `mcpServers: { nome: { command, args } }` |
| Codex | `~/.codex/config.toml` | `[mcp_servers.nome]` com `command` e `args` |
| Antigravity | `plugins/agent-devkit/mcp_config.json` | `mcpServers: { … }` |
| Copilot | `mcp.json` do perfil do VS Code | `servers: { nome: { type: "stdio", command, args } }` |

No `config.toml` do Codex a escrita acontece dentro de um bloco delimitado por comentários, para não tocar em nada que você tenha configurado no mesmo arquivo.

## Permissões

Só Claude Code e Codex têm modelo de permissão declarativo.

- **Claude Code**: `permissions.deny` no `settings.json`. O devkit adiciona guardas destrutivas (`rm -rf /`, `sudo rm`, `git push --force`) sem mexer no seu `allow` nem no `defaultMode`.
- **Codex**: `approval_policy` e `sandbox_mode` no `config.toml` — decisão de risco pessoal, o devkit não mexe.
- **Antigravity**: permissão vem das respostas de hook `PreToolUse` (`deny` / `ask` / `force_ask`).
- **Copilot**: sem modelo declarativo equivalente.

## Limitações conhecidas

- **Hooks no VS Code Copilot** são a superfície com documentação mais nova. O devkit escreve `~/.copilot/hooks.json` no contrato do Claude Code, que é o que a documentação indica. Se sua versão do VS Code ainda não executar hooks, o resto (instruções, regras, skills, agentes, prompts, MCP) funciona normalmente.
- **Antigravity roda hooks de forma síncrona** e bloqueia o loop do agente. `typecheck` e `quality-gate` são os mais lentos; se incomodar, aumente o `timeout` ou remova esses dois do `hooks.json` do plugin.
- **Sem subagentes no Antigravity**: as personas são invocáveis como skill, mas não rodam em contexto separado.

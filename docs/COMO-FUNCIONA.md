# Como funciona

A parte técnica do agent-devkit: onde cada coisa é instalada, como os hooks funcionam nas quatro ferramentas e o que o instalador faz para não estragar a sua configuração. Para o mapeamento completo de conceitos entre as ferramentas, veja [MAPPING.md](MAPPING.md).

## Onde cada ferramenta recebe

A instalação é global (na sua pasta de usuário) e vale para todos os projetos. O conteúdo do kit é copiado para `~/.agent-devkit`, e a configuração de cada ferramenta aponta para lá.

| | Claude Code | Codex | Antigravity | VS Code (Copilot) |
|---|---|---|---|---|
| Instruções | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` | `plugins/agent-devkit/rules/AGENTS.md` | `~/.copilot/AGENTS.md` |
| Regras | `~/.claude/rules/` | dentro do AGENTS.md | dentro do AGENTS.md | `~/.copilot/instructions/*.instructions.md` |
| Skills | `~/.claude/skills/` | `~/.agents/skills/` | `plugins/agent-devkit/skills/` | `~/.copilot/skills/` |
| Agentes | `~/.claude/agents/` | skills `role-*` | skills `role-*` | `~/.copilot/agents/*.agent.md` |
| Comandos | `~/.claude/commands/` | `~/.codex/prompts/` | skills `cmd-*` | `~/.copilot/prompts/*.prompt.md` |
| Hooks | `settings.json` | `~/.codex/hooks.json` | `plugins/agent-devkit/hooks.json` | `~/.copilot/hooks.json` |
| MCP | `settings.json` | `~/.codex/config.toml` | `mcp_config.json` | `mcp.json` do perfil do VS Code |

No Antigravity, `plugins/agent-devkit` fica em `~/.gemini/config/plugins/agent-devkit`.

## Hooks que funcionam nas quatro

Cada ferramenta manda um JSON diferente para o hook e espera uma resposta diferente de volta. O hook é escrito uma vez só, e `core/hooks/lib/payload.js` faz a tradução:

| | Claude / Codex / Copilot | Antigravity |
|---|---|---|
| Nome da ferramenta | `tool_name: "Bash"` | `toolCall.name: "run_command"` |
| Argumentos | `tool_input.file_path` | `toolCall.args.TargetFile` |
| Bloquear | exit code 2 + stderr | `{"decision":"deny","reason":"..."}` no stdout |
| Liberar | exit 0 | `{"decision":"allow"}` |

Os hooks instalados:

| Hook | Evento | O que faz |
|---|---|---|
| `session-context` | SessionStart / PreInvocation | Coloca o fluxo de trabalho padrão no começo da conversa |
| `commit-quality` | PreToolUse (shell) | **Bloqueia** commit com secret ou `.env`; avisa sobre console.log e mensagem fora do padrão conventional commits |
| `config-protection` | PreToolUse (edit) | **Bloqueia** edição de eslint/prettier/biome/tsconfig: o agente corrige o código, não a regra |
| `console-warn` | PostToolUse (edit) | Aponta `console.log` esquecido |
| `design-quality-check` | PostToolUse (edit) | Detecta UI genérica: gradiente roxo para azul, "Get Started", Lorem ipsum |
| `quality-gate` | PostToolUse (edit) | Roda o Prettier/Biome do próprio projeto no arquivo editado |
| `typecheck` | PostToolUse (edit) | `tsc --noEmit` no projeto que contém o arquivo |

## Segurança da sua configuração

O instalador não sobrescreve o que é seu:

- Faz backup (`*.bak-devkit-<data>`) antes de tocar em qualquer arquivo que já existe
- Faz merge no `settings.json` e no `hooks.json`: suas chaves e seus hooks continuam lá
- No `config.toml` do Codex escreve só dentro de um bloco marcado
- Reinstalar não duplica hook nem bloco de configuração
- `uninstall` remove só o que o kit escreveu

## Estrutura do `core/`

```
core/
├── AGENTS.md        # instruções globais (definição de pronto, fluxo, stack, arquitetura)
├── agents/          # 18 agentes
├── skills/          # 23 skills (SKILL.md, mesmo formato nas 4 ferramentas)
├── commands/        # 12 comandos (slash commands)
├── rules/           # 12 regras sempre ativas
├── hooks/           # 7 hooks + lib/payload.js (o tradutor)
└── mcp.json         # servidores MCP
```

Para adicionar uma skill: crie `core/skills/minha-skill/SKILL.md` com `name` e `description` no frontmatter e rode `install` de novo. Ela aparece nas quatro ferramentas.

## Testes

```bash
node test/smoke.mjs
```

Instala tudo numa pasta temporária (nunca na sua configuração real), confere cada ferramenta, dispara cada hook com o JSON real de cada uma e testa o assistente de instalação.

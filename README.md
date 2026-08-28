# Agent Devkit

Uma configuração de agentes, quatro ferramentas. Instala o mesmo time de agentes, skills, comandos, regras, hooks e MCP servers no **Claude Code**, **Codex**, **Antigravity** e **VS Code (GitHub Copilot)**.

```bash
git clone <url-do-repo> agent-devkit
cd agent-devkit
node bin/devkit.mjs install
```

Sem dependências. Só Node 18+.

## O que é instalado

| Asset | Qtd | O que é |
|---|---|---|
| Agentes | 18 | Time completo — dev, reviewer, architect, QA, devops, PO, PM, UX, data, CTO, CEO |
| Skills | 23 | React, Prisma, Supabase, Firebase, E2E, security review, design system, TDD, motion, Obsidian |
| Comandos | 12 | `/plan` `/verify` `/code-review` `/tdd` `/security-scan` `/feature-dev` `/build-fix` `/quality-gate` … |
| Regras | 12 | coding-style, security, testing, performance, typescript-react, accessibility, git-workflow, error-handling … |
| Hooks | 7 | Bloqueio de secrets no commit, proteção de config de linter, console.log, AI-slop de UI, formatter, typecheck |
| MCP servers | 3 | sequential-thinking, playwright, context7 |

## Comandos

```bash
node bin/devkit.mjs install                 # instala nos harnesses detectados
node bin/devkit.mjs install --only=codex    # instala só onde você quer
node bin/devkit.mjs install --dry-run       # mostra o que faria
node bin/devkit.mjs status                  # o que está instalado onde
node bin/devkit.mjs uninstall               # remove o que o devkit escreveu
node bin/devkit.mjs doctor                  # checa pré-requisitos e caminhos
node test/smoke.mjs                         # 66 checks de ponta a ponta
```

Instalação é **global** (na sua `$HOME`), vale para todos os projetos.

## Como cada ferramenta recebe

| | Claude Code | Codex | Antigravity | VS Code (Copilot) |
|---|---|---|---|---|
| Instruções | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` | `plugins/agent-devkit/rules/AGENTS.md` | `~/.copilot/AGENTS.md` |
| Regras | `~/.claude/rules/` | inlined no AGENTS.md | inlined no AGENTS.md | `~/.copilot/instructions/*.instructions.md` |
| Skills | `~/.claude/skills/` | `~/.agents/skills/` | `plugins/agent-devkit/skills/` | `~/.copilot/skills/` |
| Agentes | `~/.claude/agents/` | skills `role-*` | skills `role-*` | `~/.copilot/agents/*.agent.md` |
| Comandos | `~/.claude/commands/` | `~/.codex/prompts/` | skills `cmd-*` | `~/.copilot/prompts/*.prompt.md` |
| Hooks | `settings.json` | `~/.codex/hooks.json` | `plugins/agent-devkit/hooks.json` | `~/.copilot/hooks.json` |
| MCP | `settings.json` | `~/.codex/config.toml` | `mcp_config.json` | `mcp.json` do perfil VS Code |

Detalhes em [docs/MAPPING.md](docs/MAPPING.md).

## Hooks que funcionam nos quatro

Cada ferramenta manda um JSON diferente pro hook e espera uma resposta diferente de volta. O hook é escrito **uma vez** e `core/hooks/lib/payload.js` cuida da tradução:

| | Claude / Codex / Copilot | Antigravity |
|---|---|---|
| Nome da ferramenta | `tool_name: "Bash"` | `toolCall.name: "run_command"` |
| Argumentos | `tool_input.file_path` | `toolCall.args.TargetFile` |
| Bloquear | exit code 2 + stderr | `{"decision":"deny","reason":"…"}` no stdout |
| Liberar | exit 0 | `{"decision":"allow"}` |

Os hooks instalados:

| Hook | Evento | O que faz |
|---|---|---|
| `session-context` | SessionStart / PreInvocation | Injeta o pipeline padrão no começo da conversa |
| `commit-quality` | PreToolUse (shell) | **Bloqueia** commit com secret ou `.env`; avisa sobre console.log e commit fora do padrão conventional |
| `config-protection` | PreToolUse (edit) | **Bloqueia** edição de eslint/prettier/biome/tsconfig — obriga a corrigir o código, não a regra |
| `console-warn` | PostToolUse (edit) | Aponta `console.log` deixado pra trás |
| `design-quality-check` | PostToolUse (edit) | Detecta UI genérica: gradiente purple-to-blue, "Get Started", Lorem ipsum |
| `quality-gate` | PostToolUse (edit) | Roda o Prettier/Biome do próprio projeto no arquivo editado |
| `typecheck` | PostToolUse (edit) | `tsc --noEmit` no projeto que contém o arquivo |

## Segurança da sua config

O instalador **não sobrescreve o que é seu**:

- Faz backup (`*.bak-devkit-<data>`) antes de tocar em qualquer arquivo existente
- Faz merge no `settings.json` / `hooks.json` — suas chaves e seus hooks continuam lá
- No `config.toml` do Codex escreve só dentro de um bloco marcado
- Reinstalar é idempotente: não duplica hook nem bloco de config
- `uninstall` remove só o que o devkit escreveu

## Customizar

Tudo vive em `core/`. Edite e rode `install` de novo.

```
core/
├── AGENTS.md        # instruções globais (DoD, pipeline, stack, arquitetura)
├── agents/          # 18 personas
├── skills/          # 23 skills (SKILL.md — mesmo formato nas 4 ferramentas)
├── commands/        # 12 slash commands
├── rules/           # 12 regras sempre ativas
├── hooks/           # 7 hooks + lib/payload.js (o normalizador)
└── mcp.json         # MCP servers
```

Para adicionar uma skill: crie `core/skills/minha-skill/SKILL.md` com frontmatter `name` e `description`, rode `install`. Ela aparece nas quatro.

## Requisitos

Node 18+. As ferramentas em si (Claude Code, Codex, Antigravity, VS Code) você instala separadamente — o devkit só configura as que encontrar.

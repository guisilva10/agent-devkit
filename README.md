# Agent Devkit

O mesmo time de 18 agentes e 23 skills no **Claude Code**, **Codex**, **Antigravity** e **VS Code (GitHub Copilot)**, instalado com um comando.

## Instalar em 1 minuto

**1. Tenha o Node 18 ou mais novo.** Confira no terminal:

```bash
node -v
```

Se aparecer `v18` ou maior, está ok. Se der erro ou for menor, baixe a versão LTS em [nodejs.org](https://nodejs.org) e abra o terminal de novo.

**2. Rode:**

```bash
npx github:guisilva10/agent-devkit
```

O assistente mostra as ferramentas que achou na sua máquina, você escolhe onde instalar, vê o resumo e confirma. Nada é alterado antes do seu "sim". Se o npm perguntar `Ok to proceed?`, aperte Enter.

Prefere instalar direto, sem perguntas? `npx github:guisilva10/agent-devkit install --yes`

<details>
<summary>Alternativa: clonar o repositório</summary>

```bash
git clone https://github.com/guisilva10/agent-devkit.git
cd agent-devkit
node bin/devkit.mjs
```

</details>

## Primeiros passos depois de instalar

Feche e abra de novo a ferramenta. Depois, dentro de um projeto seu:

| Ferramenta | Experimente | O que acontece |
|---|---|---|
| Claude Code | `/plan adicionar login com Google` | Monta um plano passo a passo e espera seu ok antes de mexer no código |
| Codex | `/prompts:code-review` | Faz code review das suas mudanças: segurança, qualidade, performance |
| VS Code (Copilot) | `/verify` no chat, modo Agent | Roda build, tipos, lint, testes e segurança antes de abrir o PR |

No Antigravity não existe comando com barra: peça pelo nome, por exemplo "use a skill cmd-plan para planejar o login com Google".

## O que vem no kit

18 agentes, 23 skills, 12 comandos, 12 regras sempre ativas, 7 hooks de proteção e 3 servidores MCP (sequential-thinking, playwright e context7).

<details>
<summary><b>18 agentes</b>: um time completo, do júnior ao CTO</summary>

| Agente | O que faz |
|---|---|
| `agent-governor` | Organiza o time de agentes: configura fluxos e coordena quem faz o quê |
| `aidesigner-frontend` | Cria ou redesenha telas, landing pages e dashboards com o AIDesigner |
| `architect` | Desenha a arquitetura: padrões, DDD, APIs e integração entre sistemas |
| `business-analyst` | Levanta requisitos, analisa dados e mapeia processos do negócio |
| `ceo` | Visão de negócio: estratégia, preço, posicionamento e receita |
| `code-reviewer` | Revisa o código que você acabou de escrever e aponta melhorias |
| `cto` | Decisões de tecnologia: stack, escala, segurança e trade-offs |
| `data-engineer` | Banco de dados: schema, migrations, queries e modelagem |
| `dev-fullstack` | Dev sênior: features completas, refatoração e bugs difíceis |
| `dev-junior` | Tarefas simples e bem definidas: componentes básicos e bugs pequenos |
| `devops` | CI/CD, deploy, GitHub Actions, Vercel/Render e infraestrutura |
| `frontend-junior` | Telas e componentes simples com Tailwind e shadcn |
| `product-manager` | Roadmap, planejamento de sprint, prazos e riscos |
| `product-owner` | Backlog, histórias de usuário, critérios de aceite e prioridades |
| `qa-engineer` | Estratégia e plano de testes, análise de bugs |
| `scrum-master` | Cerimônias ágeis, organização da sprint e desbloqueio do time |
| `squad-creator` | Monta o time ideal de agentes para um projeto |
| `ux-designer` | UX/UI: fluxos, componentes, design system e acessibilidade |

No Codex e no Antigravity os agentes viram skills `role-<nome>` (ex.: `role-code-reviewer`).

</details>

<details>
<summary><b>23 skills</b>: conhecimento que o agente puxa quando precisa</summary>

| Skill | O que faz |
|---|---|
| `aidesigner-frontend` | Gera e refina interfaces com o AIDesigner |
| `backend-patterns` | Padrões de backend: API, repository, services, middleware, cache, auth e rate limit |
| `database-migrations` | Migrations seguras com rollback e sem downtime (Postgres, Prisma, Drizzle, Supabase) |
| `defuddle` | Lê páginas da web como markdown limpo, gastando menos tokens |
| `design-system` | Cria e audita design systems e detecta UI com cara de IA |
| `e2e-testing` | Testes E2E com Playwright: setup, fixtures, login, CI e screenshots |
| `firebase-optimization` | Menos leituras e menos custo no Firestore: batch, cache, listeners e offline |
| `frontend-design-direction` | Define a direção visual antes de codar (mobile first, sem cara de IA) |
| `github-agent` | Automação de GitHub: PRs, issues, branches e GitHub Actions |
| `graphify` | Transforma código, docs ou imagens num grafo de conhecimento (HTML + JSON) |
| `json-canvas` | Cria e edita arquivos `.canvas` do Obsidian: mapas mentais e fluxogramas |
| `make-interfaces-better` | Acabamento de UI: alinhamento, sombras, cantos, animação e área de toque |
| `motion-ui` | Animações em React/Next.js com Framer Motion, leves e acessíveis |
| `obsidian-bases` | Cria e edita Obsidian Bases (`.base`): visões, filtros e fórmulas |
| `obsidian-cli` | Usa o Obsidian pelo terminal: notas, tarefas, busca e plugins |
| `obsidian-markdown` | Markdown do Obsidian: wikilinks, embeds, callouts e propriedades |
| `prisma-patterns` | Boas práticas de Prisma: queries, transações, N+1 e paginação |
| `react-patterns` | Padrões de React 19: hooks, Server Components, Suspense, forms e TanStack Query |
| `security-review` | Auditoria de segurança: OWASP Top 10, secrets, validação e auth |
| `supabase-migrations` | Migrations do Supabase por script versionado, em vez de colar no SQL Editor |
| `tdd-workflow` | TDD passo a passo: teste que falha, código que passa, refatoração e 80% de cobertura |
| `ui-ux-designer` | Interfaces modernas e acessíveis com shadcn/ui, Tailwind, Framer Motion e Lucide |
| `verification-loop` | Checagem completa antes do PR: build, tipos, lint, testes, segurança e diff |

</details>

<details>
<summary><b>12 comandos</b>: atalhos com barra, como <code>/plan</code> e <code>/verify</code></summary>

| Comando | O que faz |
|---|---|
| `/aidesigner` | Cria ou ajusta uma tela com o AIDesigner usando o contexto do seu projeto |
| `/build-fix` | Corrige erros de build e TypeScript com a menor mudança possível |
| `/code-review` | Review completo: segurança, qualidade, performance, React/Next.js e acessibilidade |
| `/e2e` | Configura o Playwright ou escreve e roda testes E2E (`setup`, `write`, `run`, `ci`) |
| `/feature-dev` | Fluxo completo de feature: plano, TDD, código, review, verificação, commit e PR |
| `/plan` | Planeja a implementação passo a passo e espera seu ok antes de codar |
| `/quality-gate` | Check rápido entre tarefas: build, tipos, lint e console.log esquecido |
| `/resume-session` | Retoma a última sessão salva, com todo o contexto |
| `/save-session` | Salva o estado da sessão para continuar depois |
| `/security-scan` | Procura vulnerabilidades: OWASP Top 10, secrets, validação e auth |
| `/tdd` | Escreve os testes primeiro e implementa depois |
| `/verify` | Roda todas as checagens antes do PR: build, tipos, lint, testes e segurança |

No Codex os comandos aparecem como `/prompts:<nome>`. No Antigravity viram skills `cmd-<nome>`.

</details>

Os hooks fazem coisas como bloquear commit com senha ou `.env` e avisar sobre `console.log` esquecido. A lista completa está em [docs/COMO-FUNCIONA.md](docs/COMO-FUNCIONA.md).

## É seguro?

- **Backup antes de mexer:** todo arquivo que já existe ganha uma cópia `nome.bak-devkit-<data>` antes de ser alterado.
- **Não apaga o que é seu:** suas configurações, hooks e servidores MCP continuam lá. O kit só adiciona os dele.
- **Dá para desfazer:** `uninstall` remove só o que o kit escreveu.
- **Dá para ver antes:** `--dry-run` mostra o que seria feito, sem mudar nada.

## Comandos úteis

| O que você quer | Via npx | Na pasta clonada |
|---|---|---|
| Assistente de instalação | `npx github:guisilva10/agent-devkit` | `node bin/devkit.mjs` |
| Instalar sem perguntas | `npx github:guisilva10/agent-devkit install` | `node bin/devkit.mjs install` |
| Instalar só em algumas | `npx github:guisilva10/agent-devkit install --only=claude,codex` | `node bin/devkit.mjs install --only=claude,codex` |
| Ver antes, sem mudar nada | `npx github:guisilva10/agent-devkit install --dry-run` | `node bin/devkit.mjs install --dry-run` |
| Ver o que está instalado | `npx github:guisilva10/agent-devkit status` | `node bin/devkit.mjs status` |
| Conferir Node e caminhos | `npx github:guisilva10/agent-devkit doctor` | `node bin/devkit.mjs doctor` |
| Desinstalar | `npx github:guisilva10/agent-devkit uninstall` | `node bin/devkit.mjs uninstall` |

Nomes para o `--only`: `claude`, `codex`, `antigravity`, `copilot` (VS Code).

## Problemas comuns

<details>
<summary>Minha ferramenta não foi detectada</summary>

O kit procura a pasta de configuração (`~/.claude`, `~/.codex`, `~/.gemini`, `~/.copilot` ou a do VS Code) ou o programa no PATH. Se você acabou de instalar a ferramenta, abra ela uma vez e rode o comando de novo. Também dá para marcar na mão no assistente ou forçar: `install --only=claude`. Para ver onde o kit está procurando, rode `doctor`.

</details>

<details>
<summary>Windows e PowerShell</summary>

- **`npx` não é reconhecido:** instale o Node em [nodejs.org](https://nodejs.org) e feche e abra o terminal.
- **"a execução de scripts foi desabilitada neste sistema":** use `npx.cmd github:guisilva10/agent-devkit` ou rode no Prompt de Comando (cmd).
- **Erro falando de `git` (`spawn git ENOENT`):** o `npx github:` precisa do Git. Instale em [git-scm.com](https://git-scm.com) ou use o link direto, que não precisa de Git:
  `npx https://github.com/guisilva10/agent-devkit/archive/refs/heads/main.tar.gz`

</details>

<details>
<summary>Como desinstalar</summary>

`npx github:guisilva10/agent-devkit uninstall`. Remove só o que o kit escreveu e mantém os backups. A pasta `~/.agent-devkit` fica; pode apagar na mão se quiser.

</details>

<details>
<summary>Como atualizar</summary>

Rode o mesmo comando de novo. Ele instala a versão mais nova por cima, sem duplicar nada. Se você clonou, rode `git pull` antes.

</details>

## Customizar

Tudo o que é instalado vive em `core/`: agentes, skills, comandos, regras, hooks e MCP. Clone o repositório, edite o que quiser e rode `node bin/devkit.mjs install`. Os detalhes técnicos (onde cada ferramenta recebe cada coisa, como os hooks funcionam nas quatro) estão em [docs/COMO-FUNCIONA.md](docs/COMO-FUNCIONA.md) e [docs/MAPPING.md](docs/MAPPING.md).

---

Feito por Guilherme Silva. Siga no Instagram: [@owillemwww](https://instagram.com/owillemwww)

Licença: a definir.

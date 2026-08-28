# 📚 Exemplos Práticos - GitHub Agent

## Exemplo 1: Criar Pull Request

**Pergunta do usuário:**
> "Crie um PR para estas mudanças"

**Ação do GitHub Agent:**
```typescript
// 1. Analisa mudanças locais
const status = await bash("git status --short");
const diff = await bash("git diff --stat");
const commits = await bash("git log origin/main..HEAD --oneline");

// 2. Cria PR
const pr = await mcp__github__create_pull_request({
  owner: "usuario",
  repo: "projeto",
  title: "feat: Add user authentication",
  head: "feature/auth",
  base: "main",
  body: `
## Summary
Implementa sistema de autenticação de usuários com JWT.

## Changes
- Adicionado middleware de autenticação
- Criado serviço de token JWT
- Implementados endpoints de login/logout
- Adicionados testes unitários

## Test Plan
1. Registrar novo usuário em /api/register
2. Fazer login em /api/login
3. Acessar rota protegida com token
4. Verificar logout em /api/logout

## Screenshots
![Login Flow](./screenshots/login.png)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
  `,
  draft: false
});

console.log(`✅ PR criado: ${pr.html_url}`);
```

---

## Exemplo 2: Code Review Completo

**Pergunta do usuário:**
> "Revise o PR #123 focando em segurança"

**Ação do GitHub Agent:**
```typescript
// 1. Busca detalhes do PR
const pr = await mcp__github__get_pull_request({
  owner: "usuario",
  repo: "projeto",
  pull_number: 123
});

// 2. Obtém arquivos modificados
const files = await mcp__github__get_pull_request_files({
  owner: "usuario",
  repo: "projeto",
  pull_number: 123
});

// 3. Analisa cada arquivo
const securityIssues = [];
const suggestions = [];

for (const file of files) {
  const content = await mcp__github__get_file_contents({
    owner: "usuario",
    repo: "projeto",
    path: file.filename,
    branch: pr.head.ref
  });

  // Análise de segurança
  if (content.includes('eval(')) {
    securityIssues.push({
      file: file.filename,
      issue: 'Uso de eval() é perigoso - vulnerável a code injection'
    });
  }

  if (content.includes('innerHTML')) {
    securityIssues.push({
      file: file.filename,
      issue: 'innerHTML pode causar XSS - use textContent ou sanitize'
    });
  }
}

// 4. Cria review
await mcp__github__create_pull_request_review({
  owner: "usuario",
  repo: "projeto",
  pull_number: 123,
  body: `
## Security Review

### ⚠️ Issues Encontrados (${securityIssues.length})

${securityIssues.map((issue, i) => `
${i + 1}. **${issue.file}**
   - ${issue.issue}
`).join('\n')}

### Recomendações

1. Remova uso de \`eval()\` e use alternativas seguras
2. Sanitize HTML antes de usar innerHTML
3. Valide inputs do usuário no backend
4. Adicione testes de segurança

### ✅ Pontos Positivos

- Boa estrutura de código
- Testes cobrem casos principais
- Documentação clara
  `,
  event: securityIssues.length > 0 ? 'REQUEST_CHANGES' : 'APPROVE',
  comments: securityIssues.map(issue => ({
    path: issue.file,
    line: 1, // linha específica onde está o problema
    body: `⚠️ **Security Issue**: ${issue.issue}`
  }))
});
```

---

## Exemplo 3: Gestão de Issues

**Pergunta do usuário:**
> "Liste issues antigas e sugira quais fechar"

**Ação do GitHub Agent:**
```typescript
// 1. Busca issues abertas
const allIssues = await mcp__github__list_issues({
  owner: "usuario",
  repo: "projeto",
  state: "open",
  sort: "created",
  direction: "asc"
});

// 2. Filtra issues antigas (>90 dias)
const now = new Date();
const oldIssues = allIssues.filter(issue => {
  const created = new Date(issue.created_at);
  const days = (now - created) / (1000 * 60 * 60 * 24);
  return days > 90;
});

// 3. Analisa cada issue antiga
const analysis = oldIssues.map(issue => ({
  number: issue.number,
  title: issue.title,
  age: Math.floor((now - new Date(issue.created_at)) / (1000 * 60 * 60 * 24)),
  comments: issue.comments,
  labels: issue.labels.map(l => l.name),
  lastActivity: issue.updated_at,
  suggestion: determineAction(issue)
}));

function determineAction(issue) {
  if (issue.comments === 0) return 'FECHAR - Sem engajamento';
  if (issue.labels.includes('wontfix')) return 'FECHAR - Marcado como wontfix';
  if (issue.labels.includes('duplicate')) return 'FECHAR - Duplicado';
  if (issue.comments > 5) return 'MANTER - Discussão ativa';
  return 'REVISAR - Pedir atualização';
}
```

**Resposta:**
```
📋 Análise de Issues Antigas (>90 dias)

Total: 12 issues

┌─────────────────────────────────────────────────────────┐
│ SUGESTÃO: FECHAR (6 issues)                             │
├─────────────────────────────────────────────────────────┤
│ #45  - Bug no login (180 dias, 0 comentários)          │
│ #67  - Feature X (150 dias, wontfix)                   │
│ #89  - Erro ao salvar (120 dias, duplicate)            │
│ #102 - Performance issue (95 dias, 0 comentários)      │
│ #115 - UI bug (92 dias, 1 comentário, sem resposta)    │
│ #128 - Docs outdated (91 dias, wontfix)                │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ SUGESTÃO: REVISAR (4 issues)                            │
├─────────────────────────────────────────────────────────┤
│ #78  - Add dark mode (145 dias, 3 comentários)         │
│ #91  - Export feature (110 dias, 2 comentários)        │
│ #103 - Mobile support (98 dias, 4 comentários)         │
│ #119 - API improvements (94 dias, 2 comentários)       │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ SUGESTÃO: MANTER (2 issues)                             │
├─────────────────────────────────────────────────────────┤
│ #88  - Redesign dashboard (132 dias, 12 comentários)   │
│ #95  - Integração X (105 dias, 8 comentários)          │
└─────────────────────────────────────────────────────────┘

Deseja que eu feche as issues sugeridas?
```

---

## Exemplo 4: Merge Strategy

**Pergunta do usuário:**
> "Faça merge do PR #456 usando squash"

**Ação do GitHub Agent:**
```typescript
// 1. Verifica status do PR
const pr = await mcp__github__get_pull_request({
  owner: "usuario",
  repo: "projeto",
  pull_number: 456
});

// 2. Verifica checks
const status = await mcp__github__get_pull_request_status({
  owner: "usuario",
  repo: "projeto",
  pull_number: 456
});

// 3. Valida se pode fazer merge
if (status.state !== 'success') {
  throw new Error(`❌ Checks falhando: ${status.statuses.filter(s => s.state !== 'success').map(s => s.context).join(', ')}`);
}

// 4. Atualiza branch se necessário
if (pr.mergeable_state === 'behind') {
  await mcp__github__update_pull_request_branch({
    owner: "usuario",
    repo: "projeto",
    pull_number: 456
  });

  // Aguarda novos checks
  console.log('⏳ Branch atualizado, aguardando checks...');
  await waitForChecks(456);
}

// 5. Faz merge com squash
const result = await mcp__github__merge_pull_request({
  owner: "usuario",
  repo: "projeto",
  pull_number: 456,
  merge_method: "squash",
  commit_title: pr.title,
  commit_message: `${pr.body}\n\nPR #456`
});

console.log(`✅ PR merged: ${result.sha}`);
```

---

## Exemplo 5: Busca Avançada

**Pergunta do usuário:**
> "Encontre todos os lugares onde usamos a função 'processPayment'"

**Ação do GitHub Agent:**
```typescript
// 1. Busca código
const results = await mcp__github__search_code({
  q: 'processPayment repo:usuario/projeto',
  per_page: 100
});

// 2. Organiza resultados
const byFile = {};
results.items.forEach(item => {
  if (!byFile[item.path]) {
    byFile[item.path] = [];
  }
  byFile[item.path].push({
    line: item.text_matches?.[0]?.fragment,
    url: item.html_url
  });
});
```

**Resposta:**
```
🔍 Resultados para "processPayment"

Encontrado em 8 arquivos:

1. src/services/payment.ts (5 ocorrências)
   - Linha 23: function processPayment(amount, method)
   - Linha 45: await processPayment(total, 'credit_card')
   - Linha 67: export { processPayment }
   [Ver arquivo →](url)

2. src/api/checkout.ts (2 ocorrências)
   - Linha 12: import { processPayment } from '../services/payment'
   - Linha 34: const result = await processPayment(order.total)
   [Ver arquivo →](url)

3. tests/payment.test.ts (3 ocorrências)
   - Linha 10: describe('processPayment', () => {
   - Linha 15: const result = processPayment(100, 'pix')
   - Linha 28: expect(processPayment).toHaveBeenCalled()
   [Ver arquivo →](url)

...
```

---

## Exemplo 6: Análise de PRs Pendentes

**Pergunta do usuário:**
> "Quais PRs estão aguardando review há muito tempo?"

**Ação do GitHub Agent:**
```typescript
// 1. Lista todos os PRs abertos
const prs = await mcp__github__list_pull_requests({
  owner: "usuario",
  repo: "projeto",
  state: "open",
  sort: "created",
  direction: "asc"
});

// 2. Para cada PR, verifica reviews
const analysis = await Promise.all(prs.map(async (pr) => {
  const reviews = await mcp__github__get_pull_request_reviews({
    owner: "usuario",
    repo: "projeto",
    pull_number: pr.number
  });

  const lastReview = reviews[reviews.length - 1];
  const waitingTime = lastReview
    ? (Date.now() - new Date(lastReview.submitted_at))
    : (Date.now() - new Date(pr.created_at));

  return {
    number: pr.number,
    title: pr.title,
    author: pr.user.login,
    created: pr.created_at,
    waitingDays: Math.floor(waitingTime / (1000 * 60 * 60 * 24)),
    reviewCount: reviews.length,
    status: lastReview?.state || 'PENDING',
    url: pr.html_url
  };
}));

// 3. Ordena por tempo de espera
analysis.sort((a, b) => b.waitingDays - a.waitingDays);
```

**Resposta:**
```
⏰ PRs Aguardando Review

Total: 7 PRs abertos

🚨 URGENTE (>5 dias):

1. PR #432 - feat: Add export feature (8 dias)
   👤 @joao
   📊 1 review solicitando mudanças
   🔗 [Ver PR](url)

2. PR #445 - fix: Critical bug in checkout (6 dias)
   👤 @maria
   📊 0 reviews
   ⚠️  CRÍTICO - Sem reviews ainda!
   🔗 [Ver PR](url)

---

⚠️  ATENÇÃO (3-5 dias):

3. PR #450 - refactor: Update API structure (4 dias)
   👤 @pedro
   📊 2 reviews aprovados, 1 pendente
   🔗 [Ver PR](url)

4. PR #451 - docs: Update README (3 dias)
   👤 @ana
   📊 0 reviews
   🔗 [Ver PR](url)

---

✅ NORMAL (<3 dias):

5. PR #456 - test: Add integration tests (2 dias)
6. PR #457 - chore: Update dependencies (1 dia)
7. PR #458 - feat: Dark mode (hoje)

Recomendação: Priorize review dos PRs #432 e #445
```

---

## Integração com Git Local

O GitHub Agent pode usar comandos git locais:

```bash
# Ver diff do que será incluído no PR
git diff main...feature-branch

# Ver commits que serão incluídos
git log main..feature-branch --oneline

# Verificar se branch está atualizada
git fetch origin && git status
```

#!/usr/bin/env node
/**
 * End-to-end smoke test.
 *
 * Installs the devkit into a throwaway HOME, asserts every harness got a real,
 * valid configuration, then feeds each hook the exact payload shape its harness
 * sends and checks the answer it gives back.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'devkit-test-'));
const ENV = { ...process.env, HOME: SANDBOX, USERPROFILE: SANDBOX };

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed++;
    console.log('  \x1b[32m✓\x1b[0m ' + name);
  } else {
    failed++;
    console.log('  \x1b[31m✗\x1b[0m ' + name + (detail ? ' — ' + detail : ''));
  }
}

function section(title) {
  console.log('\n\x1b[1m' + title + '\x1b[0m');
}

const has = (...parts) => fs.existsSync(path.join(SANDBOX, ...parts));
const json = (...parts) => {
  try { return JSON.parse(fs.readFileSync(path.join(SANDBOX, ...parts), 'utf8')); } catch { return null; }
};
const text = (...parts) => {
  try { return fs.readFileSync(path.join(SANDBOX, ...parts), 'utf8'); } catch { return ''; }
};

// ---------------------------------------------------------------- install

section('Instalação (HOME sandbox: ' + SANDBOX + ')');
const run = spawnSync(process.execPath, [
  path.join(REPO, 'bin', 'devkit.mjs'), 'install',
  '--only=claude,codex,antigravity,copilot', '--quiet',
], { env: ENV, encoding: 'utf8', cwd: REPO });

check('instalador roda sem erro', run.status === 0, run.stderr?.trim().slice(0, 300));

// ---------------------------------------------------------------- assets

section('Assets compartilhados');
check('~/.agent-devkit/hooks/lib/payload.js', has('.agent-devkit', 'hooks', 'lib', 'payload.js'));
check('~/.agent-devkit/skills populado', (fs.existsSync(path.join(SANDBOX, '.agent-devkit', 'skills'))
  ? fs.readdirSync(path.join(SANDBOX, '.agent-devkit', 'skills')).length : 0) >= 20);
check('AGENTS.merged.md tem as regras inlined', text('.agent-devkit', 'AGENTS.merged.md').includes('<!-- rule: security -->'));

// ---------------------------------------------------------------- claude

section('Claude Code');
check('CLAUDE.md', has('.claude', 'CLAUDE.md'));
check('agents/ com roles genéricos', has('.claude', 'agents', 'dev-fullstack.md'));
check('skills/', has('.claude', 'skills', 'react-patterns', 'SKILL.md'));
check('commands/', has('.claude', 'commands', 'verify.md'));
check('rules/', has('.claude', 'rules', 'security.md'));
{
  const s = json('.claude', 'settings.json');
  const hooks = Object.values(s?.hooks || {}).flat().flatMap((g) => g.hooks || []);
  check('settings.json com 7 hooks', hooks.length === 7, 'achou ' + hooks.length);
  check('settings.json com MCP servers', Object.keys(s?.mcpServers || {}).length === 3);
  check('permissions.deny com guardas', (s?.permissions?.deny || []).includes('Bash(rm -rf /)'));
}

// ---------------------------------------------------------------- codex

section('Codex');
check('~/.codex/AGENTS.md', has('.codex', 'AGENTS.md'));
check('AGENTS.md carrega as regras', text('.codex', 'AGENTS.md').includes('<!-- rule: testing -->'));
check('skills em ~/.agents/skills', has('.agents', 'skills', 'react-patterns', 'SKILL.md'));
check('personas viraram skills', has('.agents', 'skills', 'role-code-reviewer', 'SKILL.md'));
check('persona-skill leva a descrição real do agente',
  !text('.agents', 'skills', 'role-code-reviewer', 'SKILL.md').includes('Persona de code-reviewer'));
check('prompts (slash commands)', has('.codex', 'prompts', 'verify.md'));
{
  const h = json('.codex', 'hooks.json');
  const flat = Object.values(h?.hooks || {}).flat().flatMap((g) => g.hooks || []);
  check('hooks.json com 7 hooks', flat.length === 7, 'achou ' + flat.length);
  const toml = text('.codex', 'config.toml');
  check('config.toml com bloco gerenciado', toml.includes('# >>> agent-devkit (managed) >>>'));
  check('config.toml declara mcp_servers', toml.includes('[mcp_servers.playwright]'));
  check('config.toml com args em TOML válido', toml.includes('args = ["-y", "@playwright/mcp", "--browser", "chrome"]'));
}

// ---------------------------------------------------------------- antigravity

section('Antigravity');
const AG = ['.gemini', 'config', 'plugins', 'agent-devkit'];
check('plugin.json', has(...AG, 'plugin.json'));
check('rules/AGENTS.md', has(...AG, 'rules', 'AGENTS.md'));
check('skills/', has(...AG, 'skills', 'react-patterns', 'SKILL.md'));
check('comandos viraram skills', has(...AG, 'skills', 'cmd-verify', 'SKILL.md'));
check('mcp_config.json', has(...AG, 'mcp_config.json'));
{
  const h = json(...AG, 'hooks.json');
  check('hooks.json nomeado por hook', Object.keys(h || {}).length === 7, 'achou ' + Object.keys(h || {}).length);
  check('matcher traduzido pros nomes do Antigravity',
    JSON.stringify(h?.['commit-quality'] || {}).includes('run_command'));
  check('SessionStart mapeado pra PreInvocation', Boolean(h?.['session-context']?.PreInvocation));
  const cfg = json('.gemini', 'config', 'config.json');
  check('plugin habilitado no config.json', cfg?.plugins?.['agent-devkit']?.enabled === true);
}

// ---------------------------------------------------------------- copilot

section('VS Code (Copilot)');
check('~/.copilot/AGENTS.md', has('.copilot', 'AGENTS.md'));
check('instructions com applyTo', text('.copilot', 'instructions', 'typescript-react.instructions.md').includes('applyTo:'));
check('prompt files', has('.copilot', 'prompts', 'verify.prompt.md'));
check('prompt file com a descrição do comando',
  text('.copilot', 'prompts', 'verify.prompt.md').includes('Verification loop'));
check('custom agents', has('.copilot', 'agents', 'code-reviewer.agent.md'));
check('skills/', has('.copilot', 'skills', 'react-patterns', 'SKILL.md'));
check('hooks.json', has('.copilot', 'hooks.json'));

// ---------------------------------------------------------------- hooks behaviour

section('Hooks — payload real de cada harness');

const HOOKS = path.join(SANDBOX, '.agent-devkit', 'hooks');

function fireHook(file, harness, payload) {
  const r = spawnSync(process.execPath, [path.join(HOOKS, file), '--harness=' + harness], {
    input: JSON.stringify(payload), encoding: 'utf8', env: ENV, timeout: 20000,
  });
  return { status: r.status, stdout: (r.stdout || '').trim(), stderr: (r.stderr || '').trim() };
}

// A protected config file must be blocked, in every harness dialect.
const protectedFile = path.join(SANDBOX, 'tsconfig.json');
fs.writeFileSync(protectedFile, '{}');

{
  const claude = fireHook('config-protection.js', 'claude', {
    hook_event_name: 'PreToolUse',
    tool_name: 'Edit',
    tool_input: { file_path: protectedFile },
  });
  check('claude: edição de tsconfig.json bloqueada (exit 2)', claude.status === 2, 'exit ' + claude.status);
  check('claude: motivo do bloqueio no stderr', claude.stderr.includes('BLOQUEADO'));

  const codex = fireHook('config-protection.js', 'codex', {
    hook_event_name: 'PreToolUse',
    tool_name: 'Edit',
    tool_input: { file_path: protectedFile },
  });
  check('codex: mesmo bloqueio', codex.status === 2, 'exit ' + codex.status);

  const ag = fireHook('config-protection.js', 'antigravity', {
    toolCall: { name: 'edit_file', args: { TargetFile: protectedFile } },
    workspacePaths: [SANDBOX],
  });
  let agOut = null;
  try { agOut = JSON.parse(ag.stdout); } catch {}
  check('antigravity: responde JSON (nunca exit 2)', ag.status === 0, 'exit ' + ag.status);
  check('antigravity: decision=deny', agOut?.decision === 'deny', JSON.stringify(agOut));
  check('antigravity: reason preenchido', Boolean(agOut?.reason));
}

{
  // A file the devkit does not protect must pass through untouched.
  const free = path.join(SANDBOX, 'app.ts');
  fs.writeFileSync(free, 'export const x = 1;\n');
  const ag = fireHook('config-protection.js', 'antigravity', {
    toolCall: { name: 'edit_file', args: { TargetFile: free } },
  });
  let out = null;
  try { out = JSON.parse(ag.stdout); } catch {}
  check('antigravity: arquivo comum liberado', out?.decision === 'allow', JSON.stringify(out));
}

{
  // console.log detection reads the file that was just written.
  const dirty = path.join(SANDBOX, 'dirty.ts');
  fs.writeFileSync(dirty, 'console.log("debug")\n');
  const claude = fireHook('console-warn.js', 'claude', {
    hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: dirty },
  });
  check('claude: console.log reportado', claude.stderr.includes('console.log'), claude.stderr.slice(0, 120));

  const ag = fireHook('console-warn.js', 'antigravity', {
    toolCall: { name: 'write_file', args: { AbsolutePath: dirty } },
  });
  check('antigravity: PostToolUse devolve {}', ag.stdout === '{}', ag.stdout);
  check('antigravity: aviso vai pro stderr', ag.stderr.includes('console.log'));
}

{
  // Design check must fire on AI-slop markup.
  const slop = path.join(SANDBOX, 'Hero.tsx');
  fs.writeFileSync(slop, 'export const Hero = () => <div className="bg-gradient-to-r from-purple-500 to-blue-500">Get Started</div>\n');
  const r = fireHook('design-quality-check.js', 'claude', {
    tool_name: 'Write', tool_input: { file_path: slop },
  });
  check('design check pega gradiente purple-to-blue', r.stderr.includes('AI slop'), r.stderr.slice(0, 120));
  check('design check pega "Get Started"', r.stderr.includes('Get Started'));
}

{
  // Commit gate: a staged .env or a secret must stop the commit.
  const r = fireHook('commit-quality.js', 'claude', {
    tool_name: 'Bash', tool_input: { command: 'ls -la' },
  });
  check('comando não-commit passa direto', r.status === 0, 'exit ' + r.status);

  const agAllow = fireHook('commit-quality.js', 'antigravity', {
    toolCall: { name: 'run_command', args: { CommandLine: 'ls -la' } },
  });
  let out = null;
  try { out = JSON.parse(agAllow.stdout); } catch {}
  check('antigravity: lê CommandLine corretamente', out?.decision === 'allow', JSON.stringify(out));

  const badMsg = fireHook('commit-quality.js', 'claude', {
    tool_name: 'Bash', tool_input: { command: 'git commit -m "mudancas varias"' },
  });
  check('commit sem conventional prefix é sinalizado', badMsg.stderr.includes('conventional'), badMsg.stderr.slice(0, 160));
}

{
  // Session context injects the pipeline reminder in the right shape.
  const claude = fireHook('session-context.js', 'claude', { hook_event_name: 'SessionStart' });
  check('claude: lembrete de pipeline no stdout', claude.stdout.includes('Pipeline padrao'), claude.stdout.slice(0, 80));

  const first = fireHook('session-context.js', 'antigravity', { invocationNum: 1 });
  const later = fireHook('session-context.js', 'antigravity', { invocationNum: 7 });
  let f = null, l = null;
  try { f = JSON.parse(first.stdout); l = JSON.parse(later.stdout); } catch {}
  check('antigravity: injeta na primeira invocação', Boolean(f?.injectSteps?.[0]?.ephemeralMessage));
  check('antigravity: silencioso nas seguintes', !l?.injectSteps);
}

{
  // Malformed stdin must never hang or crash the agent loop.
  const r = spawnSync(process.execPath, [path.join(HOOKS, 'config-protection.js'), '--harness=claude'], {
    input: 'not json at all', encoding: 'utf8', env: ENV, timeout: 10000,
  });
  check('stdin inválido não derruba o hook', r.status === 0, 'exit ' + r.status);
}

// ---------------------------------------------------------------- idempotency

section('Reinstalação e remoção');
spawnSync(process.execPath, [path.join(REPO, 'bin', 'devkit.mjs'), 'install',
  '--only=claude,codex', '--quiet'], { env: ENV, encoding: 'utf8', cwd: REPO });
{
  const s = json('.claude', 'settings.json');
  const hooks = Object.values(s?.hooks || {}).flat().flatMap((g) => g.hooks || []);
  check('reinstalar não duplica hooks', hooks.length === 7, 'achou ' + hooks.length);
  const toml = text('.codex', 'config.toml');
  const blocks = (toml.match(/# >>> agent-devkit/g) || []).length;
  check('reinstalar não duplica o bloco TOML', blocks === 1, 'achou ' + blocks);
}

{
  // A user's own setting must survive an install.
  const p = path.join(SANDBOX, '.claude', 'settings.json');
  const s = JSON.parse(fs.readFileSync(p, 'utf8'));
  s.model = 'meu-modelo';
  s.hooks.PreToolUse.push({ matcher: 'Bash', hooks: [{ type: 'command', command: 'echo meu-hook' }] });
  fs.writeFileSync(p, JSON.stringify(s, null, 2));

  spawnSync(process.execPath, [path.join(REPO, 'bin', 'devkit.mjs'), 'install', '--only=claude', '--quiet'],
    { env: ENV, encoding: 'utf8', cwd: REPO });

  const after = json('.claude', 'settings.json');
  const all = Object.values(after?.hooks || {}).flat().flatMap((g) => g.hooks || []);
  check('config do usuário preservada', after?.model === 'meu-modelo');
  check('hook do usuário preservado', all.some((h) => h.command === 'echo meu-hook'));
  check('hooks do devkit sem duplicata', all.filter((h) => String(h.command).includes('.agent-devkit')).length === 7);
}

{
  const r = spawnSync(process.execPath, [path.join(REPO, 'bin', 'devkit.mjs'), 'uninstall',
    '--only=claude,codex,antigravity,copilot', '--quiet'], { env: ENV, encoding: 'utf8', cwd: REPO });
  check('uninstall roda sem erro', r.status === 0, r.stderr?.slice(0, 200));
  check('plugin do Antigravity removido', !has(...AG, 'plugin.json'));
  check('prompts do Codex removidos', !has('.codex', 'prompts', 'verify.md'));
  const s = json('.claude', 'settings.json');
  const left = Object.values(s?.hooks || {}).flat().flatMap((g) => g.hooks || [])
    .filter((h) => String(h.command).includes('.agent-devkit'));
  check('hooks do devkit removidos do settings.json', left.length === 0, 'restaram ' + left.length);
  check('hook do usuário sobreviveu ao uninstall',
    Object.values(s?.hooks || {}).flat().flatMap((g) => g.hooks || []).some((h) => h.command === 'echo meu-hook'));
}

// ---------------------------------------------------------------- cli and wizard

section('CLI e assistente (HOME sandbox separada)');
{
  const HOME2 = fs.mkdtempSync(path.join(os.tmpdir(), 'devkit-wizard-'));
  const ENV2 = { ...process.env, HOME: HOME2, USERPROFILE: HOME2 };
  const at = (...parts) => fs.existsSync(path.join(HOME2, ...parts));
  // Claude Code and Codex "installed": both get detected and pre-checked.
  fs.mkdirSync(path.join(HOME2, '.claude'));
  fs.mkdirSync(path.join(HOME2, '.codex'));

  const cli = (args, input = '') => spawnSync(process.execPath, [path.join(REPO, 'bin', 'devkit.mjs'), ...args],
    { env: ENV2, encoding: 'utf8', cwd: REPO, input, timeout: 30000 });
  const outputs = [];
  const runCli = (args, input) => { const r = cli(args, input); outputs.push(r.stdout + r.stderr); return r; };

  const help = runCli([]);
  check('sem terminal e sem comando mostra a ajuda', help.status === 0 && help.stdout.includes('assistente de instalação'),
    help.stdout.slice(0, 120));
  check('sem terminal não instala nada', !at('.agent-devkit'));

  const unknown = runCli(['instalar']);
  check('comando desconhecido sai com erro', unknown.status === 1 && unknown.stderr.includes('Comando desconhecido'));

  const dry = runCli(['install', '--dry-run']);
  check('install --dry-run mostra os destinos', dry.status === 0 && dry.stdout.includes(path.join(HOME2, '.claude')));
  check('install --dry-run não escreve nada', !at('.agent-devkit') && !at('.claude', 'CLAUDE.md'));

  const wizDry = runCli(['--interactive', '--dry-run'], '\n');
  check('assistente lista as ferramentas encontradas', /\[x\] 1\. Claude Code/.test(wizDry.stdout) &&
    /\[x\] 2\. Codex/.test(wizDry.stdout), wizDry.stdout.slice(0, 300));
  check('assistente --dry-run não escreve nada', wizDry.status === 0 && !at('.agent-devkit'));

  const wizNo = runCli(['--interactive'], '\nn\n');
  check('assistente respeita o "n"', wizNo.status === 0 && wizNo.stdout.includes('nada foi alterado') &&
    !at('.agent-devkit'));

  const wizQuit = runCli(['--interactive'], 'q\n');
  check('assistente sai com q', wizQuit.status === 0 && !at('.agent-devkit'));

  const wizEof = runCli(['--interactive'], '');
  check('assistente cancela quando a entrada acaba', wizEof.status === 130 && !at('.agent-devkit'));

  // Uncheck Claude Code (1), try a bad answer, then confirm.
  const wiz = runCli(['--interactive'], '1\n\ntalvez\ns\n');
  check('assistente instala depois do "s"', wiz.status === 0 && wiz.stdout.includes('Pronto'), wiz.stderr.slice(0, 200));
  check('assistente instalou no Codex', at('.codex', 'AGENTS.md') && at('.codex', 'prompts', 'plan.md'));
  check('assistente pulou o que foi desmarcado', !at('.claude', 'CLAUDE.md'));
  check('assistente mostra os próximos passos', wiz.stdout.includes('Próximos passos') && wiz.stdout.includes('plan'));

  const yes = runCli(['--yes', '--only=claude']);
  check('--yes sem comando instala direto', yes.status === 0 && at('.claude', 'CLAUDE.md'));

  const stat = runCli(['status']);
  check('status mostra o que foi instalado', /Claude Code\s+instalado/.test(stat.stdout), stat.stdout);

  check('mensagens do CLI sem travessão', outputs.every((o) => !o.includes('—')),
    (outputs.find((o) => o.includes('—')) || '').slice(0, 120));
  check('sem cores quando a saída não é um terminal', outputs.every((o) => !o.includes('\x1b[')));

  fs.rmSync(HOME2, { recursive: true, force: true });
}

section('Pacote (npx github:guisilva10/agent-devkit)');
{
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8'));
  const bins = Object.values(pkg.bin || {});
  check('package.json tem um único bin', bins.length === 1, JSON.stringify(pkg.bin));
  const binFile = path.join(REPO, bins[0] || 'missing');
  check('bin existe e tem shebang do node', fs.existsSync(binFile) &&
    fs.readFileSync(binFile, 'utf8').startsWith('#!/usr/bin/env node'));
  check('files inclui bin, src e core', ['bin', 'src', 'core'].every((f) => (pkg.files || []).includes(f)));
  check('zero dependências', !pkg.dependencies && !pkg.devDependencies);
  check('sem script de prepare (npx via GitHub não roda build)', !pkg.scripts?.prepare);
}

section('README');
{
  const readme = fs.readFileSync(path.join(REPO, 'README.md'), 'utf8');
  check('README sem travessão', !/[—–]/.test(readme));
  check('README sem URL placeholder', !readme.includes('<url-do-repo>'));
  check('README tem o comando npx', readme.includes('npx github:guisilva10/agent-devkit'));
  const core = path.join(REPO, 'core');
  const agents = fs.readdirSync(path.join(core, 'agents')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
  const skills = fs.readdirSync(path.join(core, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const commands = fs.readdirSync(path.join(core, 'commands')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
  const missing = [
    ...agents.filter((a) => !readme.includes('| `' + a + '` |')),
    ...skills.filter((s) => !readme.includes('| `' + s + '` |')),
    ...commands.filter((c) => !readme.includes('| `/' + c + '` |')),
  ];
  check('README lista todos os agentes, skills e comandos', missing.length === 0, 'faltando: ' + missing.join(', '));
  const links = [...readme.matchAll(/\]\((docs\/[^)]+)\)/g)].map((m) => m[1]);
  check('links para docs/ existem', links.length > 0 && links.every((l) => fs.existsSync(path.join(REPO, l))));
}

// ---------------------------------------------------------------- sanitation

section('Sanitização');
{
  const banned = /karposs|2V Educa|udo-bastos|admin-mastermind|magalee|orbyx|synqx|obsidianvault|Lorraine|Juninho|Willem|Samira/i;
  const offenders = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!/\.(md|json|js|mjs|toml)$/.test(e.name)) continue;
      if (banned.test(fs.readFileSync(p, 'utf8'))) offenders.push(path.relative(REPO, p));
    }
  };
  walk(path.join(REPO, 'core'));
  check('core sem referências internas', offenders.length === 0, offenders.slice(0, 5).join(', '));
}

// ---------------------------------------------------------------- done

fs.rmSync(SANDBOX, { recursive: true, force: true });
console.log('\n' + (failed === 0
  ? '\x1b[32m' + passed + ' checks passaram\x1b[0m'
  : '\x1b[31m' + failed + ' falharam\x1b[0m, ' + passed + ' passaram'));
process.exit(failed === 0 ? 0 : 1);

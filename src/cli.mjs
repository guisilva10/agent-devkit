import path from 'node:path';
import { DEVKIT_HOME, log, readJson } from './util.mjs';
import { detectAll } from './detect.mjs';
import { REPO_ROOT, inventory, paths, stageDevkitHome } from './core.mjs';

import * as claude from './adapters/claude.mjs';
import * as codex from './adapters/codex.mjs';
import * as antigravity from './adapters/antigravity.mjs';
import * as copilot from './adapters/copilot.mjs';

export const ADAPTERS = { claude, codex, antigravity, copilot };
export const IDS = Object.keys(ADAPTERS);

export const REPO_URL = 'https://github.com/guisilva10/agent-devkit';
const NPX = 'npx github:guisilva10/agent-devkit';

const green = (s) => '\x1b[32m' + s + '\x1b[0m';
const red = (s) => '\x1b[31m' + s + '\x1b[0m';
const yellow = (s) => '\x1b[33m' + s + '\x1b[0m';
export const bold = (s) => '\x1b[1m' + s + '\x1b[0m';
export const dim = (s) => '\x1b[2m' + s + '\x1b[0m';

/** How the user should call us again: the npx line, or the local script. */
export function runCommand() {
  if (/[\\/](_npx|node_modules)[\\/]/.test(REPO_ROOT)) return NPX;
  const script = path.join(REPO_ROOT, 'bin', 'devkit.mjs');
  const rel = path.relative(process.cwd(), script);
  if (rel === path.join('bin', 'devkit.mjs')) return 'node bin/devkit.mjs';
  return 'node "' + script + '"';
}

/** One line describing everything the kit ships. */
export function contentsLine() {
  const inv = inventory();
  return inv.agents.length + ' agentes, ' + inv.skills.length + ' skills, ' +
    inv.commands.length + ' comandos, ' + inv.rules.length + ' regras, ' +
    inv.hooks.length + ' hooks e ' + inv.mcp.length + ' servidores MCP';
}

/** Parse --only=a,b. Returns null when the flag is absent; exits on unknown ids. */
export function parseOnly(value) {
  if (!value) return null;
  const ids = value.split(',').map((s) => s.trim()).filter(Boolean);
  const bad = ids.filter((id) => !ADAPTERS[id]);
  if (bad.length || !ids.length) {
    log.err('Ferramenta desconhecida: ' + (bad.join(', ') || '(vazio)'));
    log.plain('Opções válidas: ' + IDS.join(', '));
    process.exit(1);
  }
  return ids;
}

/** Targets for install/uninstall: --only wins, otherwise whatever is detected. */
export function selection(only) {
  const forced = parseOnly(only);
  if (forced) return forced;
  const detected = detectAll().filter((h) => h.present).map((h) => h.id);
  if (!detected.length) {
    log.err('Não encontrei Claude Code, Codex, Antigravity nem VS Code nesta máquina.');
    log.plain('Instale uma dessas ferramentas e rode de novo, ou escolha na mão:');
    log.plain('  ' + runCommand() + ' install --only=claude,codex,antigravity,copilot');
    process.exit(1);
  }
  return detected;
}

/** Print where each target will write. */
export function printPlan(targets) {
  log.plain(bold('O que vai ser instalado:'));
  log.plain('  ' + contentsLine());
  log.plain('');
  log.plain(bold('Onde:'));
  const width = 28;
  for (const id of targets) {
    const a = ADAPTERS[id];
    a.where.forEach((p, i) => log.plain('  ' + (i === 0 ? a.label : '').padEnd(width) + p));
  }
  log.plain('  ' + 'Arquivos do kit'.padEnd(width) + DEVKIT_HOME);
}

export function printSafety() {
  log.plain('Antes de mexer em qualquer arquivo que já existe, o kit salva uma cópia');
  log.plain('(nome-do-arquivo.bak-devkit-<data>). Suas configurações continuam lá,');
  log.plain('e o comando uninstall desfaz o que o kit escreveu.');
}

/**
 * Install into each target. Returns one result per target; never throws, so a
 * failure in one tool does not stop the others.
 */
export function installTargets(targets, { onResult } = {}) {
  const mcp = readJson(paths.mcp, {});
  stageDevkitHome();
  const results = [];
  for (const id of targets) {
    const adapter = ADAPTERS[id];
    let result;
    try {
      result = { id, label: adapter.label, ok: true, lines: adapter.install({ mcp }) };
    } catch (err) {
      result = { id, label: adapter.label, ok: false, error: err.message, lines: [] };
    }
    results.push(result);
    onResult?.(result);
  }
  return results;
}

const FIRST_STEP = {
  claude: 'Claude Code: abra num projeto e digite  /plan criar uma tela de login',
  codex: 'Codex: digite  /prompts:plan criar uma tela de login  (em versões antigas, /plan)',
  antigravity: 'Antigravity: peça  "use a skill cmd-plan para planejar uma tela de login"',
  copilot: 'VS Code: abra o chat do Copilot no modo Agent e digite  /plan criar uma tela de login',
};

export function printNextSteps(ids) {
  log.plain(bold('Próximos passos:'));
  log.plain('  1. Feche e abra de novo as ferramentas que estavam abertas.');
  log.plain('  2. Faça o primeiro teste:');
  for (const id of ids) log.plain('       ' + FIRST_STEP[id]);
  log.plain('  3. Para ver o que foi instalado:  ' + runCommand() + ' status');
  log.plain('');
  log.plain('Dúvidas e exemplos: ' + REPO_URL);
}

export function cmdInstall({ only, dryRun }) {
  const targets = selection(only);
  log.plain('');
  printPlan(targets);
  log.plain('');

  if (dryRun) {
    log.warn('Modo teste (--dry-run): nada foi alterado.');
    return;
  }

  log.step('Copiando arquivos do kit para ' + DEVKIT_HOME);
  log.plain('');
  const results = installTargets(targets, {
    onResult: (r) => {
      log.step(r.label);
      for (const line of r.lines) log.plain('    ' + line);
      if (r.ok) log.ok(r.label + ' configurado');
      else log.err(r.label + ': ' + r.error);
      log.plain('');
    },
  });

  const ok = results.filter((r) => r.ok).map((r) => r.id);
  if (ok.length < results.length) process.exitCode = 1;
  if (ok.length) printNextSteps(ok);
}

export function cmdStatus() {
  log.plain('');
  for (const h of detectAll()) {
    const adapter = ADAPTERS[h.id];
    const s = h.present ? adapter.status() : null;
    const mark = !h.present ? '  ' : s.installed ? green('✓') + ' ' : yellow('!') + ' ';
    const detail = !h.present
      ? 'não encontrado'
      : s.installed
        ? 'instalado: ' + s.skills + ' skills, ' + s.hooks + ' hooks'
        : 'encontrado, kit ainda não instalado';
    log.plain(mark + h.label.padEnd(28) + detail);
  }
  log.plain('');
}

export function cmdUninstall({ only }) {
  const targets = selection(only);
  log.plain('');
  for (const id of targets) {
    const adapter = ADAPTERS[id];
    const removed = adapter.uninstall();
    log.ok(adapter.label + ': ' + (removed.length ? removed.length + ' itens removidos' : 'nada para remover'));
  }
  log.plain('');
  log.warn('As cópias de segurança (.bak-devkit-*) foram mantidas.');
  log.plain('A pasta ' + DEVKIT_HOME + ' também ficou. Pode apagar na mão se quiser.');
}

export function cmdDoctor() {
  log.plain('');
  const node = process.versions.node;
  const major = Number(node.split('.')[0]);
  log.plain((major >= 18 ? green('✓') : red('✗')) + ' Node ' + node + (major >= 18 ? '' : ' (precisa ser 18 ou mais novo)'));

  const inv = inventory();
  const empty = Object.entries(inv).filter(([, v]) => !v.length).map(([k]) => k);
  log.plain((empty.length ? red('✗') : green('✓')) + ' Conteúdo do kit' + (empty.length ? ': faltando ' + empty.join(', ') : ''));

  for (const h of detectAll()) {
    log.plain((h.present ? green('✓') : ' ') + ' ' + h.label + ' em ' + h.home + (h.present ? '' : ' (não encontrado)'));
  }
  log.plain('');
}

export function cmdHelp() {
  const run = runCommand();
  log.plain(`
${bold('agent-devkit')}: o mesmo time de agentes no Claude Code, Codex, Antigravity e VS Code.

Como usar:
  ${run}
      abre o assistente de instalação (pergunta antes de mexer em algo)
  ${run} <comando>
      roda um comando direto, sem perguntas

Comandos:
  install                    instala nas ferramentas encontradas
  install --only=codex       instala só nas ferramentas da lista
  install --dry-run          mostra o que seria feito, sem mexer em nada
  status                     mostra o que está instalado e onde
  doctor                     confere o Node e onde cada ferramenta fica
  uninstall                  remove só o que o kit instalou
  help                       mostra esta ajuda

Ferramentas: claude, codex, antigravity, copilot (VS Code)
Mais em ${REPO_URL}
`);
}

#!/usr/bin/env node
import path from 'node:path';
import { DEVKIT_HOME, log, readJson, setQuiet } from '../src/util.mjs';
import { detectAll } from '../src/detect.mjs';
import { inventory, paths, stageDevkitHome } from '../src/core.mjs';

import * as claude from '../src/adapters/claude.mjs';
import * as codex from '../src/adapters/codex.mjs';
import * as antigravity from '../src/adapters/antigravity.mjs';
import * as copilot from '../src/adapters/copilot.mjs';

const ADAPTERS = { claude, codex, antigravity, copilot };

const argv = process.argv.slice(2);
const command = argv.find((a) => !a.startsWith('-')) || 'help';
const flag = (name) => argv.find((a) => a.startsWith('--' + name + '='))?.split('=')[1];
const has = (name) => argv.includes('--' + name);

function selection() {
  const only = flag('only');
  if (only) {
    const ids = only.split(',').map((s) => s.trim()).filter(Boolean);
    const bad = ids.filter((id) => !ADAPTERS[id]);
    if (bad.length) {
      log.err('Harness desconhecido: ' + bad.join(', '));
      log.plain('Válidos: ' + Object.keys(ADAPTERS).join(', '));
      process.exit(1);
    }
    return ids;
  }
  const detected = detectAll().filter((h) => h.present).map((h) => h.id);
  if (!detected.length) {
    log.err('Nenhum harness detectado nesta máquina.');
    log.plain('Instale um deles ou force com --only=claude,codex,antigravity,copilot');
    process.exit(1);
  }
  return detected;
}

function cmdInstall() {
  const targets = selection();
  const mcp = readJson(paths.mcp, {});
  const inv = inventory();

  log.plain('');
  log.step('Assets: ' + inv.agents.length + ' agentes · ' + inv.skills.length + ' skills · ' +
    inv.commands.length + ' comandos · ' + inv.rules.length + ' regras · ' +
    inv.hooks.length + ' hooks · ' + inv.mcp.length + ' MCP servers');

  if (has('dry-run')) {
    log.plain('');
    log.warn('dry-run — nada foi escrito. Alvos: ' + targets.join(', '));
    return;
  }

  stageDevkitHome();
  log.ok('Assets compartilhados em ' + DEVKIT_HOME);
  log.plain('');

  for (const id of targets) {
    const adapter = ADAPTERS[id];
    log.step(adapter.label);
    try {
      for (const line of adapter.install({ mcp })) log.plain('    ' + line);
      log.ok(adapter.label + ' configurado');
    } catch (err) {
      log.err(adapter.label + ': ' + err.message);
    }
    log.plain('');
  }

  log.plain('Pronto. Reinicie os agentes para carregar a configuração.');
}

function cmdStatus() {
  log.plain('');
  for (const h of detectAll()) {
    const adapter = ADAPTERS[h.id];
    const s = h.present ? adapter.status() : null;
    const mark = !h.present ? '  ' : s.installed ? '\x1b[32m✓\x1b[0m ' : '\x1b[33m!\x1b[0m ';
    const detail = !h.present
      ? 'não detectado'
      : s.installed
        ? s.skills + ' skills · ' + s.hooks + ' hooks'
        : 'detectado, devkit não instalado';
    log.plain(mark + h.label.padEnd(28) + detail);
  }
  log.plain('');
}

function cmdUninstall() {
  const targets = selection();
  log.plain('');
  for (const id of targets) {
    const adapter = ADAPTERS[id];
    const removed = adapter.uninstall();
    log.ok(adapter.label + ': ' + (removed.length ? removed.length + ' itens removidos' : 'nada a remover'));
  }
  log.plain('');
  log.warn('Backups .bak-devkit-* preservados. ' + DEVKIT_HOME + ' mantido — remova manualmente se quiser.');
}

function cmdDoctor() {
  log.plain('');
  const node = process.versions.node;
  const major = Number(node.split('.')[0]);
  log.plain((major >= 18 ? '\x1b[32m✓\x1b[0m ' : '\x1b[31m✗\x1b[0m ') + 'Node ' + node + (major >= 18 ? '' : ' (requer 18+)'));

  const inv = inventory();
  const empty = Object.entries(inv).filter(([, v]) => !v.length).map(([k]) => k);
  log.plain((empty.length ? '\x1b[31m✗\x1b[0m ' : '\x1b[32m✓\x1b[0m ') + 'Core assets' + (empty.length ? ' — vazio: ' + empty.join(', ') : ''));

  for (const h of detectAll()) {
    log.plain((h.present ? '\x1b[32m✓\x1b[0m ' : '  ') + h.label + ' → ' + h.home);
  }
  log.plain('');
}

function cmdHelp() {
  log.plain(`
agent-devkit — mesma configuração de agentes em Claude Code, Codex, Antigravity e VS Code.

  devkit install              instala nos harnesses detectados
  devkit install --only=codex instala só nos harnesses listados
  devkit install --dry-run    mostra o que seria feito
  devkit status               o que está instalado onde
  devkit uninstall            remove o que o devkit escreveu
  devkit doctor               checa pré-requisitos e caminhos

Harnesses: claude, codex, antigravity, copilot
`);
}

setQuiet(has('quiet'));

switch (command) {
  case 'install': cmdInstall(); break;
  case 'status': cmdStatus(); break;
  case 'uninstall': cmdUninstall(); break;
  case 'doctor': cmdDoctor(); break;
  default: cmdHelp();
}

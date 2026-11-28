import fs from 'node:fs';
import path from 'node:path';
import { HOME, backup, copy, ensureDir, exists, readJson, readText, writeJson, writeText } from '../util.mjs';
import { HOOK_PLAN, hookCmd, paths } from '../core.mjs';

const ROOT = path.join(HOME, '.claude');
const DEVKIT_TAG = '.agent-devkit';

export const id = 'claude';
export const label = 'Claude Code';

/** Folders this adapter writes to, shown before installing. */
export const where = [ROOT];

export function install({ mcp }) {
  ensureDir(ROOT);
  const done = [];

  for (const key of ['agents', 'skills', 'commands', 'rules']) {
    const dest = path.join(ROOT, key);
    ensureDir(dest);
    copy(paths[key], dest);
    done.push(key);
  }

  // Claude Code loads CLAUDE.md natively; keep the user's file if it is theirs.
  const claudeMd = path.join(ROOT, 'CLAUDE.md');
  const current = readText(claudeMd);
  if (current && !current.includes('Agent Devkit — Configuração Global')) backup(claudeMd);
  writeText(claudeMd, readText(paths.instructions));
  done.push('CLAUDE.md');

  const settingsPath = path.join(ROOT, 'settings.json');
  const settings = readJson(settingsPath, {}) || {};
  backup(settingsPath);

  settings.hooks = mergeHooks(settings.hooks || {});
  settings.mcpServers = { ...(settings.mcpServers || {}), ...stripDescriptions(mcp) };
  settings.permissions = mergePermissions(settings.permissions || {});
  writeJson(settingsPath, settings);
  done.push('settings.json (hooks + mcp + permissions)');

  return done;
}

function stripDescriptions(mcp) {
  const out = {};
  for (const [name, cfg] of Object.entries(mcp)) {
    const { description, ...rest } = cfg;
    out[name] = rest;
  }
  return out;
}

function mergeHooks(existing) {
  const out = {};
  // Drop any previous devkit entries so reinstalling never duplicates them.
  for (const [event, groups] of Object.entries(existing)) {
    const kept = (groups || [])
      .map((g) => ({
        ...g,
        hooks: (g.hooks || []).filter((h) => !String(h.command || '').includes(DEVKIT_TAG)),
      }))
      .filter((g) => (g.hooks || []).length > 0);
    if (kept.length) out[event] = kept;
  }

  for (const plan of HOOK_PLAN) {
    const entry = {
      type: 'command',
      command: hookCmd(plan.file, 'claude'),
      timeout: plan.timeout,
    };
    const group = plan.matcher ? { matcher: plan.matcher, hooks: [entry] } : { hooks: [entry] };
    out[plan.event] = (out[plan.event] || []).concat([group]);
  }
  return out;
}

function mergePermissions(perm) {
  const deny = new Set([
    ...(perm.deny || []),
    'Bash(rm -rf /)',
    'Bash(rm -rf ~)',
    'Bash(sudo rm *)',
    'Bash(dd *)',
    'Bash(shutdown *)',
    'Bash(reboot *)',
    'Bash(git push --force*)',
  ]);
  return { ...perm, deny: [...deny] };
}

export function uninstall() {
  const removed = [];
  for (const key of ['agents', 'skills', 'commands', 'rules']) {
    // Only remove entries the devkit ships, never the user's own.
    const dest = path.join(ROOT, key);
    if (!exists(dest)) continue;
    for (const entry of fs.readdirSync(paths[key])) {
      const target = path.join(dest, entry);
      if (exists(target)) { fs.rmSync(target, { recursive: true, force: true }); removed.push(key + '/' + entry); }
    }
  }
  const settingsPath = path.join(ROOT, 'settings.json');
  const settings = readJson(settingsPath, null);
  if (settings?.hooks) {
    for (const [event, groups] of Object.entries(settings.hooks)) {
      settings.hooks[event] = (groups || [])
        .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !String(h.command || '').includes(DEVKIT_TAG)) }))
        .filter((g) => (g.hooks || []).length > 0);
      if (!settings.hooks[event].length) delete settings.hooks[event];
    }
    writeJson(settingsPath, settings);
    removed.push('settings.json hooks');
  }
  return removed;
}

export function status() {
  const settings = readJson(path.join(ROOT, 'settings.json'), {}) || {};
  const hookCount = Object.values(settings.hooks || {})
    .flat()
    .flatMap((g) => g.hooks || [])
    .filter((h) => String(h.command || '').includes(DEVKIT_TAG)).length;
  return {
    installed: exists(path.join(ROOT, 'CLAUDE.md')) && hookCount > 0,
    hooks: hookCount,
    skills: exists(path.join(ROOT, 'skills')) ? fs.readdirSync(path.join(ROOT, 'skills')).length : 0,
  };
}

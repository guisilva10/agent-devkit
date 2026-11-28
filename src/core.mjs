import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEVKIT_HOME, copy, ensureDir, exists, listDirs, listFiles, readJson, readText, writeText } from './util.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, '..');
export const CORE = path.join(REPO_ROOT, 'core');

export const paths = {
  agents: path.join(CORE, 'agents'),
  skills: path.join(CORE, 'skills'),
  commands: path.join(CORE, 'commands'),
  rules: path.join(CORE, 'rules'),
  hooks: path.join(CORE, 'hooks'),
  instructions: path.join(CORE, 'AGENTS.md'),
  mcp: path.join(CORE, 'mcp.json'),
};

export function inventory() {
  return {
    agents: listFiles(paths.agents),
    skills: listDirs(paths.skills),
    commands: listFiles(paths.commands),
    rules: listFiles(paths.rules),
    hooks: listFiles(paths.hooks, '.js'),
    mcp: Object.keys(readJson(paths.mcp, {})),
  };
}

/** Strip YAML frontmatter, returning { meta, body }. */
export function splitFrontmatter(text) {
  // Git for Windows checks files out with CRLF by default; parse them the same way.
  text = String(text).replace(/\r\n/g, '\n');
  if (!text.startsWith('---')) return { meta: {}, body: text };
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { meta: {}, body: text };
  const raw = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^\n/, '');
  const meta = {};
  let key = null;
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) {
      key = m[1];
      meta[key] = m[2].replace(/^["']|["']$/g, '').trim();
    } else if (key && line.trim()) {
      meta[key] = (meta[key] + ' ' + line.trim()).trim();
    }
  }
  return { meta, body };
}

/**
 * One instruction file carrying everything a harness without a rules loader
 * needs: the base policy plus every rule inlined.
 */
export function buildMergedInstructions() {
  const base = readText(paths.instructions);
  const parts = [base.trimEnd(), '', '---', '', '# Regras', ''];
  for (const file of listFiles(paths.rules)) {
    const { body } = splitFrontmatter(readText(path.join(paths.rules, file)));
    const title = file.replace(/\.md$/, '');
    parts.push('<!-- rule: ' + title + ' -->');
    parts.push(body.trim(), '');
  }
  return parts.join('\n');
}

/** An agent persona re-expressed as a skill, for harnesses without subagents. */
export function agentAsSkill(file) {
  const text = readText(path.join(paths.agents, file));
  const { meta, body } = splitFrontmatter(text);
  const id = meta.name || file.replace(/\.md$/, '');
  const description = (meta.description || '')
    .replace(/\s+/g, ' ')
    .replace(/<example>[\s\S]*?<\/example>/g, '')
    .trim()
    .slice(0, 900);
  return {
    id: 'role-' + id,
    content:
      '---\n' +
      'name: role-' + id + '\n' +
      'description: >-\n  ' + (description || 'Persona de ' + id) + '\n' +
      '---\n\n' +
      body.trim() + '\n',
  };
}

/** Copy the shared asset tree into ~/.agent-devkit so every harness can point at it. */
export function stageDevkitHome() {
  ensureDir(DEVKIT_HOME);
  for (const key of ['agents', 'skills', 'commands', 'rules', 'hooks']) {
    const dest = path.join(DEVKIT_HOME, key);
    if (exists(dest)) fs.rmSync(dest, { recursive: true, force: true });
    copy(paths[key], dest);
  }
  copy(paths.instructions, path.join(DEVKIT_HOME, 'AGENTS.md'));
  copy(paths.mcp, path.join(DEVKIT_HOME, 'mcp.json'));
  writeText(path.join(DEVKIT_HOME, 'AGENTS.merged.md'), buildMergedInstructions());
  return DEVKIT_HOME;
}

/** Absolute path to an installed hook, quoted for use inside a shell command. */
export function hookCmd(name, harness) {
  const file = path.join(DEVKIT_HOME, 'hooks', name);
  return 'node "' + file + '" --harness=' + harness;
}

export const HOOK_PLAN = [
  { file: 'session-context.js', event: 'SessionStart', matcher: null, timeout: 10 },
  { file: 'commit-quality.js', event: 'PreToolUse', matcher: 'Bash', timeout: 15 },
  { file: 'config-protection.js', event: 'PreToolUse', matcher: 'Edit|Write', timeout: 5 },
  { file: 'console-warn.js', event: 'PostToolUse', matcher: 'Edit|Write', timeout: 10 },
  { file: 'design-quality-check.js', event: 'PostToolUse', matcher: 'Edit|Write', timeout: 10 },
  { file: 'quality-gate.js', event: 'PostToolUse', matcher: 'Edit|Write', timeout: 15 },
  { file: 'typecheck.js', event: 'PostToolUse', matcher: 'Edit|Write', timeout: 30 },
];

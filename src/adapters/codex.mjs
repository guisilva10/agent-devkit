import fs from 'node:fs';
import path from 'node:path';
import {
  HOME, backup, copy, ensureDir, exists, listFiles, readJson, readText,
  removeBlock, tomlValue, upsertBlock, writeJson, writeText,
} from '../util.mjs';
import { HOOK_PLAN, agentAsSkill, buildMergedInstructions, hookCmd, paths } from '../core.mjs';
import { splitFrontmatter } from '../core.mjs';

const ROOT = path.join(HOME, '.codex');
/** Shared, harness-agnostic skill root that Codex reads at user scope. */
const SKILLS_ROOT = path.join(HOME, '.agents', 'skills');
const DEVKIT_TAG = '.agent-devkit';

export const id = 'codex';
export const label = 'Codex';

/** Folders this adapter writes to, shown before installing. */
export const where = [ROOT, SKILLS_ROOT];

export function install({ mcp }) {
  ensureDir(ROOT);
  ensureDir(SKILLS_ROOT);
  const done = [];

  // Instructions: Codex has no rules loader, so the rules ship inlined.
  const agentsMd = path.join(ROOT, 'AGENTS.md');
  const current = readText(agentsMd);
  if (current && !current.includes('Agent Devkit — Configuração Global')) backup(agentsMd);
  writeText(agentsMd, buildMergedInstructions());
  done.push('AGENTS.md (instruções + 12 regras inlined)');

  // Skills copy straight over — same SKILL.md contract.
  let skillCount = 0;
  for (const name of fs.readdirSync(paths.skills)) {
    copy(path.join(paths.skills, name), path.join(SKILLS_ROOT, name));
    skillCount++;
  }

  // Codex has no subagent files, so each persona becomes an invocable skill.
  for (const file of listFiles(paths.agents)) {
    const skill = agentAsSkill(file);
    writeText(path.join(SKILLS_ROOT, skill.id, 'SKILL.md'), skill.content);
    skillCount++;
  }
  done.push(skillCount + ' skills em ~/.agents/skills');

  // Commands become slash-invocable custom prompts.
  const promptsDir = path.join(ROOT, 'prompts');
  ensureDir(promptsDir);
  for (const file of listFiles(paths.commands)) {
    const { body } = splitFrontmatter(readText(path.join(paths.commands, file)));
    writeText(path.join(promptsDir, file), body.trim() + '\n');
  }
  done.push(listFiles(paths.commands).length + ' prompts (slash commands)');

  // Hooks: same event names as Claude Code, own config file.
  const hooksPath = path.join(ROOT, 'hooks.json');
  const hooksFile = readJson(hooksPath, {}) || {};
  hooksFile.hooks = mergeHooks(hooksFile.hooks || {});
  writeJson(hooksPath, hooksFile);
  done.push('hooks.json (' + HOOK_PLAN.length + ' hooks)');

  // MCP servers live in config.toml, inside a block we own.
  const cfgPath = path.join(ROOT, 'config.toml');
  const cfg = readText(cfgPath);
  backup(cfgPath);
  writeText(cfgPath, upsertBlock(cfg, tomlMcp(mcp)));
  done.push('config.toml (' + Object.keys(mcp).length + ' MCP servers)');

  return done;
}

function tomlMcp(mcp) {
  const lines = [];
  for (const [name, cfg] of Object.entries(mcp)) {
    lines.push('[mcp_servers.' + name + ']');
    lines.push('command = ' + tomlValue(cfg.command));
    if (cfg.args) lines.push('args = ' + tomlValue(cfg.args));
    if (cfg.env) {
      lines.push('[mcp_servers.' + name + '.env]');
      for (const [k, v] of Object.entries(cfg.env)) lines.push(k + ' = ' + tomlValue(v));
    }
    lines.push('');
  }
  return lines.join('\n');
}

function mergeHooks(existing) {
  const out = {};
  for (const [event, groups] of Object.entries(existing)) {
    const kept = (groups || [])
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !String(h.command || '').includes(DEVKIT_TAG)) }))
      .filter((g) => (g.hooks || []).length > 0);
    if (kept.length) out[event] = kept;
  }
  for (const plan of HOOK_PLAN) {
    const entry = { type: 'command', command: hookCmd(plan.file, 'codex'), timeout: plan.timeout };
    const group = { matcher: plan.matcher || '*', hooks: [entry] };
    out[plan.event] = (out[plan.event] || []).concat([group]);
  }
  return out;
}

export function uninstall() {
  const removed = [];
  for (const name of fs.readdirSync(paths.skills)) {
    const p = path.join(SKILLS_ROOT, name);
    if (exists(p)) { fs.rmSync(p, { recursive: true, force: true }); removed.push('skill ' + name); }
  }
  for (const file of listFiles(paths.agents)) {
    const p = path.join(SKILLS_ROOT, agentAsSkill(file).id);
    if (exists(p)) { fs.rmSync(p, { recursive: true, force: true }); removed.push('role ' + file); }
  }
  const promptsDir = path.join(ROOT, 'prompts');
  for (const file of listFiles(paths.commands)) {
    const p = path.join(promptsDir, file);
    if (exists(p)) { fs.rmSync(p, { force: true }); removed.push('prompt ' + file); }
  }
  const hooksPath = path.join(ROOT, 'hooks.json');
  if (exists(hooksPath)) { fs.rmSync(hooksPath, { force: true }); removed.push('hooks.json'); }
  const cfgPath = path.join(ROOT, 'config.toml');
  if (exists(cfgPath)) { writeText(cfgPath, removeBlock(readText(cfgPath))); removed.push('config.toml block'); }
  return removed;
}

export function status() {
  const hooks = readJson(path.join(ROOT, 'hooks.json'), {}) || {};
  const count = Object.values(hooks.hooks || {})
    .flat()
    .flatMap((g) => g.hooks || [])
    .filter((h) => String(h.command || '').includes(DEVKIT_TAG)).length;
  return {
    installed: exists(path.join(ROOT, 'AGENTS.md')) && count > 0,
    hooks: count,
    skills: exists(SKILLS_ROOT) ? fs.readdirSync(SKILLS_ROOT).length : 0,
  };
}
